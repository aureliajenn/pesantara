import { createHash } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { AppError } from "@/db/errors";
import {
  agentRuns,
  cards,
  customers,
  promotionItems,
  promotions,
  requests,
} from "@/db/schema";
import type { CardContent, ReplyOffer, TenantContext } from "@/db/types";
import { getItems, getSettings } from "./items";
import { getOldStockCandidates } from "./old-stock";
import { assertPreparing, getOrderWithLines, quoteOrderChange } from "./order-change";
import { checkStockAndPrice, toDraftLines } from "./quote";
import { addDays, promotionMessage } from "./text";

// Menyimpan draf buatan agen. Berada di luar src/execution karena dipakai src/agents
// dan tidak pernah mengubah stok, membuat pesanan, atau mengirim pesan.

const MAX_REPLY_OFFERS = 2;
const MAX_PROMOTION_ITEMS = 5;
const CLOSED = ["COMPLETED", "ANSWERED", "NO_REPLY", "REJECTED"];

// Kunci baris permintaan agar pesan baru dan persetujuan tidak saling mendahului.
export async function lockRequest(ctx: TenantContext, requestId: string, tx: Database) {
  const [row] = await tx
    .select({ request: requests })
    .from(requests)
    .innerJoin(customers, eq(customers.id, requests.customerId))
    .where(
      and(
        eq(requests.id, requestId),
        eq(requests.workspaceId, ctx.workspaceId),
        eq(customers.companyId, ctx.companyId),
      ),
    )
    .for("update", { of: requests });
  if (!row) throw new AppError("NOT_FOUND", "Permintaan tidak ditemukan.");
  return row.request;
}

export function isClosed({ status }: { status: string }) {
  return CLOSED.includes(status);
}

// Berubah jika ada hal yang dilihat sales di kartu berubah.
export function cardRevision(content: CardContent) {
  const quote = "quote" in content ? content.quote : undefined;
  const seen = {
    lines: quote?.lines.map((line) => [
      line.sku,
      line.proposedQty,
      line.unitPrice,
      line.offerPercent,
    ]),
    discount: quote?.customerDiscountPercent,
    total: quote?.total,
    offers:
      content.type === "ORDER"
        ? content.offers.map(({ sku, discountPercent }) => [sku, discountPercent])
        : undefined,
    note: content.type === "ORDER" ? (content.note ?? "") : undefined,
    action: content.type === "ORDER_CHANGE" ? [content.orderId, content.action] : undefined,
    replyText: "replyText" in content ? content.replyText : undefined,
  };
  return createHash("sha256").update(JSON.stringify(seen)).digest("hex").slice(0, 16);
}

// Agen boleh salah memilih, jadi yang tidak memenuhi aturan dibuang oleh kode.
async function keepValidOffers(
  ctx: TenantContext,
  customerId: string,
  content: Extract<CardContent, { type: "ORDER" }>,
  tx: Database,
): Promise<ReplyOffer[]> {
  if (content.offers.length === 0) return [];
  const { maxOfferDiscount } = await getSettings(ctx, tx);
  const [candidates] = await getOldStockCandidates(ctx, customerId, tx);
  const ordered = new Set(content.quote.lines.map(({ sku }) => sku));
  const allowed = new Map(
    (candidates?.items ?? []).filter(({ sku }) => !ordered.has(sku)).map((item) => [item.sku, item]),
  );
  const offers: ReplyOffer[] = [];
  for (const { sku, discountPercent, reason } of content.offers) {
    const item = allowed.get(sku);
    if (!item || !Number.isFinite(discountPercent)) continue;
    allowed.delete(sku);
    offers.push({
      sku,
      discountPercent: Math.min(maxOfferDiscount, Math.max(0, Math.round(discountPercent))),
      daysInStock: item.daysInStock,
      reason,
    });
  }
  return offers.slice(0, MAX_REPLY_OFFERS);
}

// Angka di kartu selalu dihitung ulang di sini, bukan diambil dari keluaran LLM.
async function prepareContent(
  ctx: TenantContext,
  customerId: string,
  content: CardContent,
  tx: Database,
): Promise<CardContent> {
  if (content.type === "ORDER") {
    const quote = await checkStockAndPrice(ctx, customerId, toDraftLines(content.quote), tx);
    return { ...content, quote, offers: await keepValidOffers(ctx, customerId, content, tx) };
  }
  if (content.type === "ORDER_CHANGE") {
    const order = await getOrderWithLines(ctx, content.orderId, tx);
    if (order.customerId !== customerId) throw new AppError("NOT_FOUND", "Pesanan tidak ditemukan.");
    assertPreparing(order);
    if (content.action === "CANCEL") return { ...content, quote: undefined };
    const lines = (content.quote?.lines ?? []).map(({ sku, requestedQty }) => ({
      sku,
      quantity: requestedQty,
    }));
    return { ...content, quote: await quoteOrderChange(ctx, order, lines, tx) };
  }
  return content;
}

export async function saveCard(
  ctx: TenantContext,
  requestId: string,
  version: number,
  content: CardContent,
  db: Database = getDb(),
): Promise<string> {
  return db.transaction(async (tx) => {
    const request = await lockRequest(ctx, requestId, tx);
    if (isClosed(request)) throw new AppError("CARD_CLOSED", "Permintaan ini sudah selesai.");
    if (request.version !== version) {
      throw new AppError("CARD_OUTDATED", "Ada pesan baru dari pelanggan. Siapkan ulang drafnya.");
    }
    const prepared = await prepareContent(ctx, request.customerId, content, tx);
    await tx
      .update(cards)
      .set({ status: "OUTDATED" })
      .where(and(eq(cards.requestId, requestId), eq(cards.status, "PENDING")));
    const [card] = await tx
      .insert(cards)
      .values({
        workspaceId: ctx.workspaceId,
        requestId,
        requestVersion: version,
        type: prepared.type,
        content: prepared,
      })
      .returning({ id: cards.id });
    await tx
      .update(requests)
      .set({
        status: "WAITING_APPROVAL",
        label: prepared.type === "ANSWER" ? "QUESTION" : "ORDER",
        unsure: prepared.type === "QUESTION" && Boolean(prepared.unsureOrder),
      })
      .where(eq(requests.id, requestId));
    return card.id;
  });
}

type ProposedPromotion = {
  customerId: string;
  items: { sku: string; discountPercent: number }[];
  reason: string;
};

// Usulan promosi dari Pencari Stok Lama. Belum dikirim sampai disetujui sales.
export async function saveProposedPromotion(
  ctx: TenantContext,
  runId: string,
  { customerId, items, reason }: ProposedPromotion,
  db: Database = getDb(),
): Promise<string> {
  return db.transaction(async (tx) => {
    const [run] = await tx
      .select()
      .from(agentRuns)
      .where(
        and(
          eq(agentRuns.id, runId),
          eq(agentRuns.workspaceId, ctx.workspaceId),
          eq(agentRuns.companyId, ctx.companyId),
          eq(agentRuns.type, "PROMOTION"),
        ),
      );
    if (!run) throw new AppError("NOT_FOUND", "Pemeriksaan promosi tidak ditemukan.");
    const skus = items.map(({ sku }) => sku);
    if (skus.length < 1 || skus.length > MAX_PROMOTION_ITEMS || new Set(skus).size !== skus.length) {
      throw new AppError("INVALID_INPUT", "Satu promosi berisi 1 sampai 5 barang yang berbeda.");
    }
    const shop = (await getOldStockCandidates(ctx, undefined, tx)).find(
      (candidate) => candidate.customerId === customerId,
    );
    const allowed = new Set(shop?.items.map(({ sku }) => sku));
    if (!shop || skus.some((sku) => !allowed.has(sku))) {
      throw new AppError("INVALID_INPUT", "Toko atau barang ini tidak boleh diusulkan.");
    }
    const { maxOfferDiscount, offerValidDays } = await getSettings(ctx, tx);
    const catalog = await getItems(ctx, skus, tx);
    const priced = items.map(({ sku, discountPercent }) => ({
      variantId: catalog.get(sku)!.variantId,
      itemName: catalog.get(sku)!.itemName,
      discountPercent: Math.min(maxOfferDiscount, Math.max(0, Math.round(discountPercent) || 0)),
    }));
    const [promotion] = await tx
      .insert(promotions)
      .values({
        workspaceId: ctx.workspaceId,
        customerId,
        source: "AI",
        runId,
        reason,
        message: promotionMessage(shop.customerName, priced, addDays(new Date(), offerValidDays)),
      })
      .returning({ id: promotions.id });
    await tx.insert(promotionItems).values(
      priced.map(({ variantId, discountPercent }) => ({
        workspaceId: ctx.workspaceId,
        promotionId: promotion.id,
        variantId,
        discountPercent,
      })),
    );
    return promotion.id;
  });
}
