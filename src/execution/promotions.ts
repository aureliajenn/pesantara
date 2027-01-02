import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { AppError } from "@/db/errors";
import {
  agentSteps,
  customers,
  messages,
  promotionItems,
  promotions,
  salesUsers,
  variants,
} from "@/db/schema";
import type { TenantContext } from "@/db/types";
import { percentOf } from "@/pricing/calculate";
import { getCustomer, getItems, getSettings, listItems } from "@/pricing/items";
import { isActivePromotion, listPromotedSkus } from "@/pricing/old-stock";
import { addDays, promotionMessage } from "@/pricing/text";
import { deliverOnWeb, queueMessage } from "./messages";
import { getSalesUser, logDecision, requireReason } from "./shared";

const MAX_ITEMS = 5;

export type PromotionItemInput = { sku: string; discountPercent: number };
type PromotionStatus = (typeof promotions.$inferSelect)["status"];

// Kelompok filter di menu Promosi.
const GROUPS = {
  TO_APPROVE: ["PROPOSED"],
  WAITING: ["SENT", "SEND_FAILED"],
  ACCEPTED: ["ACCEPTED", "USED"],
  DONE: ["REJECTED_BY_SALES", "DECLINED", "EXPIRED"],
} as const satisfies Record<string, PromotionStatus[]>;

export type PromotionGroup = keyof typeof GROUPS;

async function lockPromotion(ctx: TenantContext, promotionId: string, tx: Database) {
  const [row] = await tx
    .select({ promotion: promotions, customer: customers })
    .from(promotions)
    .innerJoin(customers, eq(customers.id, promotions.customerId))
    .where(
      and(
        eq(promotions.id, promotionId),
        eq(promotions.workspaceId, ctx.workspaceId),
        eq(customers.companyId, ctx.companyId),
      ),
    )
    // Baris toko ikut dikunci agar dua promosi untuk barang yang sama tidak lolos bersamaan.
    .for("update", { of: [promotions, customers] });
  if (!row) throw new AppError("NOT_FOUND", "Promosi tidak ditemukan.");
  return row;
}

function assertStatus(current: PromotionStatus, expected: PromotionStatus) {
  if (current !== expected) {
    throw new AppError("INVALID_INPUT", "Status promosi sudah berubah. Muat ulang halaman ini.");
  }
}

async function readItems(promotionId: string, tx: Database): Promise<PromotionItemInput[]> {
  return tx
    .select({ sku: variants.sku, discountPercent: promotionItems.discountPercent })
    .from(promotionItems)
    .innerJoin(variants, eq(variants.id, promotionItems.variantId))
    .where(eq(promotionItems.promotionId, promotionId))
    .orderBy(variants.sku);
}

// Aturan isi promosi (F03 aturan 4 dan 10).
async function checkItems(ctx: TenantContext, items: PromotionItemInput[], tx: Database) {
  const skus = items.map(({ sku }) => sku);
  if (skus.length < 1 || skus.length > MAX_ITEMS || new Set(skus).size !== skus.length) {
    throw new AppError("INVALID_INPUT", "Satu promosi berisi 1 sampai 5 barang yang berbeda.");
  }
  const { maxOfferDiscount } = await getSettings(ctx, tx);
  const catalog = await getItems(ctx, skus, tx);
  return items.map(({ sku, discountPercent }) => {
    if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > maxOfferDiscount) {
      throw new AppError("INVALID_INPUT", `Diskon harus antara 0% dan ${maxOfferDiscount}%.`);
    }
    return { ...catalog.get(sku)!, discountPercent };
  });
}

type CheckedItem = Awaited<ReturnType<typeof checkItems>>[number];

// Diperiksa tepat sebelum mengirim, karena keadaannya dapat berubah sejak diusulkan.
async function assertSendable(
  ctx: TenantContext,
  customer: typeof customers.$inferSelect,
  items: CheckedItem[],
  promotionId: string | undefined,
  tx: Database,
) {
  if (customer.promoConsent !== "YES") {
    throw new AppError("INVALID_INPUT", `${customer.name} tidak menerima promosi.`);
  }
  const empty = items.find(({ freeStock }) => freeStock < 1);
  if (empty) throw new AppError("STOCK_CHANGED", `Stok ${empty.itemName} habis.`);
  const active = (await listPromotedSkus(ctx, [customer.id], tx)).filter(
    (promotion) => promotion.promotionId !== promotionId && isActivePromotion(promotion),
  );
  const double = items.find(({ sku }) => active.some((promotion) => promotion.sku === sku));
  if (double) {
    throw new AppError(
      "INVALID_INPUT",
      `${double.itemName} sudah ada di promosi lain yang masih berlaku untuk ${customer.name}.`,
    );
  }
}

async function buildMessage(
  ctx: TenantContext,
  customerName: string,
  items: CheckedItem[],
  tx: Database,
) {
  const { offerValidDays } = await getSettings(ctx, tx);
  return promotionMessage(customerName, items, addDays(new Date(), offerValidDays));
}

async function replaceItems(
  ctx: TenantContext,
  promotionId: string,
  items: CheckedItem[],
  tx: Database,
) {
  await tx.delete(promotionItems).where(eq(promotionItems.promotionId, promotionId));
  await tx.insert(promotionItems).values(
    items.map(({ variantId, discountPercent }) => ({
      workspaceId: ctx.workspaceId,
      promotionId,
      variantId,
      discountPercent,
    })),
  );
}

async function send(
  ctx: TenantContext,
  promotionId: string,
  customer: typeof customers.$inferSelect,
  items: CheckedItem[],
  salesUserId: string,
  tx: Database,
) {
  const text = await buildMessage(ctx, customer.name, items, tx);
  const messageId = await queueMessage(ctx, { customerId: customer.id, text }, tx);
  await tx
    .update(promotions)
    .set({
      status: "SENT",
      deliveryStatus: "PENDING",
      message: text,
      messageId,
      approvedBy: salesUserId,
    })
    .where(eq(promotions.id, promotionId));
  await deliverOnWeb(ctx, messageId, tx);
  return { promotionId, messageId };
}

// Pratinjau yang persis sama dengan pesan yang akan dikirim.
export async function previewPromotion(
  ctx: TenantContext,
  customerId: string,
  items: PromotionItemInput[],
  db: Database = getDb(),
) {
  const customer = await getCustomer(ctx, customerId, db);
  return buildMessage(ctx, customer.name, await checkItems(ctx, items, db), db);
}

// "Buat promosi". Menekan Kirim adalah persetujuan sales, jadi pesannya langsung dikirim.
export async function createPromotion(
  ctx: TenantContext,
  salesUserId: string,
  input: { customerId: string; items: PromotionItemInput[]; reason?: string },
  db: Database = getDb(),
) {
  return db.transaction(async (tx) => {
    await getSalesUser(ctx, salesUserId, tx);
    await getCustomer(ctx, input.customerId, tx);
    const [customer] = await tx
      .select()
      .from(customers)
      .where(eq(customers.id, input.customerId))
      .for("update");
    const items = await checkItems(ctx, input.items, tx);
    await assertSendable(ctx, customer, items, undefined, tx);
    const [{ id }] = await tx
      .insert(promotions)
      .values({
        workspaceId: ctx.workspaceId,
        customerId: customer.id,
        source: "SALES",
        reason: input.reason?.trim() || "Dibuat sales.",
        message: "",
      })
      .returning({ id: promotions.id });
    await replaceItems(ctx, id, items, tx);
    return send(ctx, id, customer, items, salesUserId, tx);
  });
}

// Mengganti isi usulan sebelum disetujui.
export async function updatePromotion(
  ctx: TenantContext,
  promotionId: string,
  salesUserId: string,
  items: PromotionItemInput[],
  db: Database = getDb(),
) {
  return db.transaction(async (tx) => {
    await getSalesUser(ctx, salesUserId, tx);
    const { promotion, customer } = await lockPromotion(ctx, promotionId, tx);
    assertStatus(promotion.status, "PROPOSED");
    const checked = await checkItems(ctx, items, tx);
    await replaceItems(ctx, promotionId, checked, tx);
    const message = await buildMessage(ctx, customer.name, checked, tx);
    await tx.update(promotions).set({ message }).where(eq(promotions.id, promotionId));
    return { promotionId, message };
  });
}

export async function approvePromotion(
  ctx: TenantContext,
  promotionId: string,
  salesUserId: string,
  db: Database = getDb(),
) {
  return db.transaction(async (tx) => {
    const sales = await getSalesUser(ctx, salesUserId, tx);
    const { promotion, customer } = await lockPromotion(ctx, promotionId, tx);
    assertStatus(promotion.status, "PROPOSED");
    const items = await checkItems(ctx, await readItems(promotionId, tx), tx);
    await assertSendable(ctx, customer, items, promotionId, tx);
    if (promotion.runId) {
      await logDecision(ctx, { runId: promotion.runId }, sales.name, `Promosi untuk ${customer.name} disetujui.`, tx);
    }
    return send(ctx, promotionId, customer, items, salesUserId, tx);
  });
}

// "Kirim ulang" untuk promosi yang gagal. Memakai pesan yang sama agar tidak ganda.
export async function resendPromotion(
  ctx: TenantContext,
  promotionId: string,
  salesUserId: string,
  db: Database = getDb(),
) {
  return db.transaction(async (tx) => {
    await getSalesUser(ctx, salesUserId, tx);
    const { promotion, customer } = await lockPromotion(ctx, promotionId, tx);
    assertStatus(promotion.status, "SEND_FAILED");
    if (!promotion.messageId || promotion.source === "ORDER_REPLY") {
      throw new AppError("INVALID_INPUT", "Penawaran ini dikirim ulang bersama balasan pesanannya.");
    }
    const items = await checkItems(ctx, await readItems(promotionId, tx), tx);
    await assertSendable(ctx, customer, items, promotionId, tx);
    const text = await buildMessage(ctx, customer.name, items, tx);
    await tx
      .update(messages)
      .set({ text, deliveryStatus: "PENDING", createdAt: new Date() })
      .where(eq(messages.id, promotion.messageId));
    await tx
      .update(promotions)
      .set({ status: "SENT", deliveryStatus: "PENDING", message: text })
      .where(eq(promotions.id, promotionId));
    await deliverOnWeb(ctx, promotion.messageId, tx);
    return { promotionId, messageId: promotion.messageId };
  });
}

export async function rejectPromotion(
  ctx: TenantContext,
  promotionId: string,
  salesUserId: string,
  reason: string,
  db: Database = getDb(),
) {
  const rejectReason = requireReason(reason);
  await db.transaction(async (tx) => {
    const sales = await getSalesUser(ctx, salesUserId, tx);
    const { promotion, customer } = await lockPromotion(ctx, promotionId, tx);
    assertStatus(promotion.status, "PROPOSED");
    await tx
      .update(promotions)
      .set({ status: "REJECTED_BY_SALES", rejectReason })
      .where(eq(promotions.id, promotionId));
    if (promotion.runId) {
      await logDecision(ctx, { runId: promotion.runId }, sales.name, `Promosi untuk ${customer.name} ditolak. Alasan: ${rejectReason}`, tx);
    }
  });
}

// Mengembalikan usulan yang ditolak sales.
export async function restorePromotion(
  ctx: TenantContext,
  promotionId: string,
  salesUserId: string,
  db: Database = getDb(),
) {
  await db.transaction(async (tx) => {
    await getSalesUser(ctx, salesUserId, tx);
    const { promotion } = await lockPromotion(ctx, promotionId, tx);
    assertStatus(promotion.status, "REJECTED_BY_SALES");
    await tx
      .update(promotions)
      .set({ status: "PROPOSED", rejectReason: null })
      .where(eq(promotions.id, promotionId));
  });
}

// Tombol "Mau" dan "Tidak dulu" di chat agen. Pesannya sendiri disimpan oleh jalur chat.
export async function answerPromotion(
  ctx: TenantContext,
  promotionId: string,
  customerId: string,
  answer: "YES" | "NO",
  db: Database = getDb(),
) {
  return db.transaction(async (tx) => {
    const { promotion } = await lockPromotion(ctx, promotionId, tx);
    if (promotion.customerId !== customerId) throw new AppError("NOT_FOUND", "Promosi tidak ditemukan.");
    if (promotion.status !== "SENT" || !promotion.validUntil || promotion.validUntil <= new Date()) {
      throw new AppError("INVALID_INPUT", "Promosi ini sudah tidak berlaku.");
    }
    const status = answer === "YES" ? ("ACCEPTED" as const) : ("DECLINED" as const);
    await tx
      .update(promotions)
      .set({ status, answer: answer === "YES" ? "Mau" : "Tidak dulu" })
      .where(eq(promotions.id, promotionId));
    return { promotionId, status };
  });
}

// Mencatat izin promosi. Penolakan juga menutup penawaran yang masih terbuka (F03 aturan 16).
export async function setPromotionConsent(
  ctx: TenantContext,
  customerId: string,
  consent: "YES" | "NO",
  source: string,
  db: Database = getDb(),
) {
  await db.transaction(async (tx) => {
    await getCustomer(ctx, customerId, tx);
    await tx
      .update(customers)
      .set({ promoConsent: consent, consentAt: new Date(), consentSource: source })
      .where(eq(customers.id, customerId));
    if (consent === "YES") return;
    await tx
      .update(promotions)
      .set({ status: "DECLINED", answer: "Toko berhenti menerima promosi." })
      .where(
        and(
          eq(promotions.customerId, customerId),
          inArray(promotions.status, ["SENT", "ACCEPTED", "SEND_FAILED"]),
        ),
      );
  });
}

// Status kedaluwarsa dihitung saat dibaca, jadi tidak perlu proses terjadwal.
export function currentStatus(
  { status, validUntil }: { status: PromotionStatus; validUntil: Date | null },
  now = new Date(),
): PromotionStatus {
  const open = status === "SENT" || status === "ACCEPTED";
  return open && validUntil && validUntil <= now ? "EXPIRED" : status;
}

export async function listPromotions(
  ctx: TenantContext,
  group?: PromotionGroup,
  db: Database = getDb(),
) {
  const rows = await db
    .select({ promotion: promotions, customer: customers, approvedBy: salesUsers.name })
    .from(promotions)
    .innerJoin(customers, eq(customers.id, promotions.customerId))
    .leftJoin(salesUsers, eq(salesUsers.id, promotions.approvedBy))
    .where(
      and(eq(promotions.workspaceId, ctx.workspaceId), eq(customers.companyId, ctx.companyId)),
    )
    .orderBy(desc(promotions.createdAt));
  const shown = rows
    .map((row) => ({ ...row, status: currentStatus(row.promotion) }))
    .filter(({ status }) => !group || (GROUPS[group] as readonly PromotionStatus[]).includes(status));
  if (shown.length === 0) return [];

  const itemRows = await db
    .select({
      promotionId: promotionItems.promotionId,
      variantId: promotionItems.variantId,
      discountPercent: promotionItems.discountPercent,
    })
    .from(promotionItems)
    .where(inArray(promotionItems.promotionId, shown.map(({ promotion }) => promotion.id)));
  const itemsOf = Map.groupBy(itemRows, ({ promotionId }) => promotionId);
  const catalog = new Map((await listItems(ctx, undefined, db)).map((item) => [item.variantId, item]));
  const runIds = [...new Set(shown.flatMap(({ promotion }) => promotion.runId ?? []))];
  const steps = runIds.length
    ? await db
        .select()
        .from(agentSteps)
        .where(inArray(agentSteps.runId, runIds))
        .orderBy(agentSteps.createdAt)
    : [];
  const stepsOf = Map.groupBy(steps, ({ runId }) => runId);

  return shown.map(({ promotion, customer, approvedBy, status }) => {
    const items = (itemsOf.get(promotion.id) ?? []).map(({ variantId, discountPercent }) => {
      const item = catalog.get(variantId)!;
      return {
        sku: item.sku,
        itemName: item.itemName,
        discountPercent,
        unitPrice: item.unitPrice,
        offerPrice: item.unitPrice - percentOf(item.unitPrice, discountPercent),
        onHand: item.onHand,
        freeStock: item.freeStock,
        daysInStock: item.daysInStock,
      };
    });
    const canSend = status === "PROPOSED" || status === "SEND_FAILED";
    return {
      ...promotion,
      status,
      customerName: customer.name,
      approvedByName: approvedBy,
      items,
      // Alasan tombol setujui atau kirim ulang dimatikan.
      blockedReason: !canSend
        ? null
        : customer.promoConsent === "NO"
          ? ("OPTED_OUT" as const)
          : items.some(({ freeStock }) => freeStock < 1)
            ? ("OUT_OF_STOCK" as const)
            : null,
      steps: promotion.runId ? (stepsOf.get(promotion.runId) ?? []) : [],
    };
  });
}
