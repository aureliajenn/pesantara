import { and, eq, sql } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { AppError, type ErrorCode } from "@/db/errors";
import { cards, customers, learnedTerms, products, requests } from "@/db/schema";
import type { CardContent, Quote, TenantContext, TermSuggestion } from "@/db/types";
import { cardRevision, isClosed, lockRequest } from "@/pricing/drafts";
import { getSettings } from "@/pricing/items";
import { getOldStockCandidates } from "@/pricing/old-stock";
import { checkStockAndPrice, toDraftLines } from "@/pricing/quote";
import { deliverOnWeb, queueMessage } from "./messages";
import { changeSalesOrder, createSalesOrder, findShortLine, previewOrderChange } from "./orders";
import { describeOrderChange, getOrderReplyDraft, type OrderReplyDraft } from "./replies";
import { getSalesUser, lockStockRows, logDecision, requireReason } from "./shared";

const MAX_REPLY_OFFERS = 2;

type OrderContent = Extract<CardContent, { type: "ORDER" }>;
type ChangeContent = Extract<CardContent, { type: "ORDER_CHANGE" }>;

export type ApproveOptions = {
  // Dari kartu yang dilihat sales. Persetujuan ditolak jika kartunya sudah berbeda.
  revision?: string;
  // "Ubah lalu kirim" untuk pertanyaan dan jawaban.
  replyText?: string;
  // Istilah yang pilihan "Ingat"-nya diaktifkan sales (F05 aturan 2).
  rememberTerms?: TermSuggestion[];
  // Untuk pembatalan pesanan.
  reason?: string;
};

export type ApproveResult =
  | { type: "MESSAGE"; messageId: string }
  | { type: "ORDER"; orderId: string; orderNumber: string; reply: OrderReplyDraft }
  | { type: "ORDER_CHANGE"; orderId: string; orderNumber: string; replyText: string };

type Refusal = { code: ErrorCode; message: string };

// Mengunci permintaannya lebih dahulu, lalu memastikan kartu masih dapat diputuskan.
async function lockOpenCard(ctx: TenantContext, cardId: string, tx: Database) {
  const [found] = await tx
    .select({ requestId: cards.requestId })
    .from(cards)
    .innerJoin(requests, eq(requests.id, cards.requestId))
    .innerJoin(customers, eq(customers.id, requests.customerId))
    .where(
      and(
        eq(cards.id, cardId),
        eq(cards.workspaceId, ctx.workspaceId),
        eq(customers.companyId, ctx.companyId),
      ),
    );
  if (!found) throw new AppError("NOT_FOUND", "Kartu tidak ditemukan.");
  const request = await lockRequest(ctx, found.requestId, tx);
  const [card] = await tx.select().from(cards).where(eq(cards.id, cardId)).for("update");
  if (card.status === "OUTDATED") {
    throw new AppError("CARD_OUTDATED", "Kartu ini sudah usang. Periksa draf yang terbaru.");
  }
  if (card.status !== "PENDING" || isClosed(request)) {
    throw new AppError("CARD_CLOSED", "Kartu ini sudah disetujui atau ditolak.");
  }
  if (card.requestVersion !== request.version) {
    throw new AppError("CARD_OUTDATED", "Ada pesan baru dari pelanggan. Tunggu draf yang terbaru.");
  }
  return { card, request };
}

async function saveContent(cardId: string, content: CardContent, tx: Database) {
  await tx.update(cards).set({ content }).where(eq(cards.id, cardId));
  return { cardId, content, revision: cardRevision(content) };
}

// Menghitung ulang kartu pesanan dengan stok, harga, dan penawaran terbaru.
// Panggil sebelum menampilkan kartu yang masih terbuka (F02 aturan 5).
export async function refreshOrderCard(ctx: TenantContext, cardId: string, db: Database = getDb()) {
  return db.transaction(async (tx) => {
    const { card, request } = await lockOpenCard(ctx, cardId, tx);
    const { content } = card;
    if (content.type !== "ORDER") return { cardId, content, revision: cardRevision(content) };
    const quote = await checkStockAndPrice(ctx, request.customerId, toDraftLines(content.quote), tx);
    return saveContent(cardId, { ...content, quote }, tx);
  });
}

export type OrderCardEdit = {
  lines: {
    sku: string;
    quantity: number;
    // Diisi jika baris ini menggantikan barang lain di kartu.
    replacesSku?: string;
  }[];
  offers?: { sku: string; discountPercent: number }[];
  note?: string;
};

// "Ubah pesanan" pada draf. Belum mengunci stok.
export async function editOrderCard(
  ctx: TenantContext,
  cardId: string,
  changes: OrderCardEdit,
  db: Database = getDb(),
) {
  return db.transaction(async (tx) => {
    const { card, request } = await lockOpenCard(ctx, cardId, tx);
    const { content } = card;
    if (content.type !== "ORDER") {
      throw new AppError("INVALID_INPUT", "Hanya kartu pesanan yang dapat diubah.");
    }
    const before = new Map(content.quote.lines.map((line) => [line.sku, line]));
    if (new Set(changes.lines.map(({ sku }) => sku)).size !== changes.lines.length) {
      throw new AppError("INVALID_INPUT", "Barang yang sama tertulis dua kali.");
    }
    if (changes.lines.some(({ quantity }) => !Number.isSafeInteger(quantity) || quantity < 1)) {
      throw new AppError("INVALID_INPUT", "Jumlah harus berupa bilangan bulat di atas 0.");
    }
    const quote = await checkStockAndPrice(
      ctx,
      request.customerId,
      changes.lines.map(({ sku, quantity, replacesSku }) => {
        const source = before.get(replacesSku ?? sku);
        return {
          sku,
          sourceText: source?.sourceText ?? "",
          requestedQty: source?.requestedQty ?? quantity,
          proposedQty: quantity,
          editedQty: quantity,
          learnedTerm: replacesSku ? undefined : source?.learnedTerm,
        };
      }),
      tx,
    );
    const short = quote.lines.find((line) => line.proposedQty < line.editedQty!);
    if (short) {
      throw new AppError(
        "STOCK_CHANGED",
        `Stok ${short.itemName} tersisa ${short.freeStock}, perlu ${short.editedQty}.`,
      );
    }
    return saveContent(
      cardId,
      {
        ...content,
        quote,
        offers: changes.offers
          ? await editOffers(ctx, request.customerId, content, changes.offers, tx)
          : content.offers,
        note: changes.note === undefined ? content.note : changes.note.trim() || undefined,
      },
      tx,
    );
  });
}

async function editOffers(
  ctx: TenantContext,
  customerId: string,
  content: OrderContent,
  edited: { sku: string; discountPercent: number }[],
  tx: Database,
) {
  const { maxOfferDiscount } = await getSettings(ctx, tx);
  if (edited.length > MAX_REPLY_OFFERS || new Set(edited.map(({ sku }) => sku)).size !== edited.length) {
    throw new AppError("INVALID_INPUT", "Satu balasan berisi paling banyak 2 penawaran yang berbeda.");
  }
  const [candidates] = await getOldStockCandidates(ctx, customerId, tx);
  return edited.map(({ sku, discountPercent }) => {
    if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > maxOfferDiscount) {
      throw new AppError("INVALID_INPUT", `Diskon harus antara 0% dan ${maxOfferDiscount}%.`);
    }
    const item = candidates?.items.find((candidate) => candidate.sku === sku);
    if (!item) throw new AppError("INVALID_INPUT", `Barang ${sku} tidak dapat ditawarkan ke toko ini.`);
    const reason = content.offers.find((offer) => offer.sku === sku)?.reason ?? "Dipilih sales";
    return { sku, discountPercent, daysInStock: item.daysInStock, reason };
  });
}

// Jumlah yang disetujui adalah jumlah yang tertera di kartu, bukan hasil hitungan baru.
function asShown(quote: Quote) {
  return quote.lines.map((line) => ({
    sourceText: line.sourceText,
    sku: line.sku,
    requestedQty: line.requestedQty,
    proposedQty: line.proposedQty,
    editedQty: line.editedQty,
    learnedTerm: line.learnedTerm,
  }));
}

async function checkOrderCard(
  ctx: TenantContext,
  customerId: string,
  content: OrderContent,
  tx: Database,
): Promise<Refusal | null> {
  const empty = content.quote.lines.find(({ proposedQty }) => proposedQty < 1);
  if (empty) {
    return {
      code: "STOCK_CHANGED",
      message: `Stok ${empty.itemName} habis. Hapus atau ganti barangnya lebih dahulu.`,
    };
  }
  const current = await checkStockAndPrice(ctx, customerId, asShown(content.quote), tx);
  for (const [index, line] of current.lines.entries()) {
    const needed = content.quote.lines[index].proposedQty;
    if (line.proposedQty < needed) {
      return {
        code: "STOCK_CHANGED",
        message: `Stok berubah: ${line.itemName} tersisa ${line.freeStock}, perlu ${needed}. Periksa kembali kartu ini.`,
      };
    }
  }
  if (cardRevision({ ...content, quote: current }) !== cardRevision(content)) {
    return { code: "PRICE_CHANGED", message: "Harga atau diskon berubah. Periksa kembali kartu ini." };
  }
  return null;
}

async function rememberTerms(
  ctx: TenantContext,
  customerId: string,
  salesUserId: string,
  content: OrderContent,
  chosen: TermSuggestion[],
  tx: Database,
) {
  for (const { term, productId } of chosen) {
    const suggested = content.termSuggestions.some(
      (suggestion) => suggestion.term === term && suggestion.productId === productId,
    );
    if (!suggested) throw new AppError("INVALID_INPUT", "Istilah ini tidak ada di kartu.");
    const [product] = await tx
      .select({ name: products.name })
      .from(products)
      .where(and(eq(products.id, productId), eq(products.companyId, ctx.companyId)));
    if (!product) throw new AppError("NOT_FOUND", "Barang untuk istilah ini tidak ditemukan.");
    const meaning = {
      productId,
      productName: product.name,
      source: "LEARNED" as const,
      createdBy: salesUserId,
    };
    await tx
      .insert(learnedTerms)
      .values({
        workspaceId: ctx.workspaceId,
        customerId,
        term: term.trim().toLowerCase().replace(/\s+/g, " "),
        ...meaning,
      })
      .onConflictDoUpdate({
        target: [learnedTerms.customerId, learnedTerms.term],
        set: { ...meaning, createdAt: sql`now()` },
      });
  }
}

async function approveOrderChange(
  ctx: TenantContext,
  content: ChangeContent,
  salesUserId: string,
  reason: string | undefined,
  tx: Database,
): Promise<ApproveResult | Refusal> {
  const { orderId, action, quote } = content;
  if (action === "UPDATE") {
    const lines = quote!.lines.map(({ sku, proposedQty }) => ({ sku, quantity: proposedQty }));
    if (lines.some(({ quantity }) => quantity < 1)) {
      return { code: "STOCK_CHANGED", message: "Ada barang yang stoknya habis. Periksa kembali kartu ini." };
    }
    const current = await previewOrderChange(ctx, orderId, lines, tx);
    const short = findShortLine(current);
    if (short) {
      return {
        code: "STOCK_CHANGED",
        message: `Stok berubah: ${short.itemName} tersisa ${short.freeStock}, perlu ${short.requestedQty}. Periksa kembali kartu ini.`,
      };
    }
    if (current.total !== quote!.total) {
      return { code: "PRICE_CHANGED", message: "Harga berubah. Periksa kembali kartu ini." };
    }
    const order = await changeSalesOrder(
      ctx,
      orderId,
      salesUserId,
      { action, lines, expectedTotal: quote!.total },
      tx,
    );
    return {
      type: "ORDER_CHANGE",
      orderId,
      orderNumber: order.orderNumber,
      replyText: describeOrderChange(
        order,
        current.lines.map(({ itemName, proposedQty }) => ({ itemName, quantity: proposedQty })),
      ),
    };
  }
  const order = await changeSalesOrder(
    ctx,
    orderId,
    salesUserId,
    { action, reason: reason ?? content.reason ?? "" },
    tx,
  );
  return {
    type: "ORDER_CHANGE",
    orderId,
    orderNumber: order.orderNumber,
    replyText: describeOrderChange(order, []),
  };
}

// Satu-satunya jalan dari draf AI ke tindakan. LLM tidak dipanggil di sini.
// Pesanan: mengunci stok dan membuat pesanan, tanpa mengirim pesan (F04 aturan 7).
export async function approveCard(
  ctx: TenantContext,
  cardId: string,
  salesUserId: string,
  options: ApproveOptions = {},
  db: Database = getDb(),
): Promise<ApproveResult> {
  const result = await db.transaction(async (tx): Promise<ApproveResult | Refusal> => {
    const sales = await getSalesUser(ctx, salesUserId, tx);
    const { card, request } = await lockOpenCard(ctx, cardId, tx);
    const { content } = card;
    if (options.revision !== undefined && options.revision !== cardRevision(content)) {
      return { code: "PRICE_CHANGED", message: "Isi kartu berubah. Periksa kembali kartu ini." };
    }

    let approved: ApproveResult;
    let finalContent: CardContent = content;
    if (content.type === "ORDER") {
      await lockStockRows(ctx, content.quote.lines.map(({ sku }) => sku), tx);
      const refusal = await checkOrderCard(ctx, request.customerId, content, tx);
      if (refusal) {
        const quote = await checkStockAndPrice(ctx, request.customerId, toDraftLines(content.quote), tx);
        await saveContent(cardId, { ...content, quote }, tx);
        return refusal;
      }
      const order = await createSalesOrder(
        ctx,
        {
          requestId: request.id,
          customerId: request.customerId,
          salesUserId,
          quote: content.quote,
          note: content.note,
        },
        tx,
      );
      await rememberTerms(ctx, request.customerId, salesUserId, content, options.rememberTerms ?? [], tx);
      await closeCard(cardId, salesUserId, content, tx);
      await tx.update(requests).set({ status: "COMPLETED" }).where(eq(requests.id, request.id));
      await logDecision(ctx, { requestId: request.id }, sales.name, `Disetujui. Pesanan ${order.orderNumber} dibuat.`, tx);
      return { type: "ORDER", ...order, reply: await getOrderReplyDraft(ctx, order.orderId, tx) };
    } else if (content.type === "ORDER_CHANGE") {
      const changed = await approveOrderChange(ctx, content, salesUserId, options.reason, tx);
      if ("code" in changed) return changed;
      approved = changed;
      await tx.update(requests).set({ status: "COMPLETED" }).where(eq(requests.id, request.id));
    } else {
      const replyText = (options.replyText ?? content.replyText ?? "").trim();
      const messageId = await queueMessage(
        ctx,
        { customerId: request.customerId, requestId: request.id, text: replyText },
        tx,
      );
      await deliverOnWeb(ctx, messageId, tx);
      approved = { type: "MESSAGE", messageId };
      finalContent = { ...content, replyText };
      await tx
        .update(requests)
        .set({ status: content.type === "QUESTION" ? "WAITING_CUSTOMER" : "ANSWERED" })
        .where(eq(requests.id, request.id));
    }
    await closeCard(cardId, salesUserId, finalContent, tx);
    await logDecision(ctx, { requestId: request.id }, sales.name, "Disetujui.", tx);
    return approved;
  });
  // Dilempar setelah transaksi selesai agar kartu yang diperbarui tetap tersimpan.
  if ("code" in result) throw new AppError(result.code, result.message);
  return result;
}

async function closeCard(cardId: string, salesUserId: string, content: CardContent, tx: Database) {
  await tx
    .update(cards)
    .set({ status: "APPROVED", approvedBy: salesUserId, approvedAt: new Date(), content })
    .where(eq(cards.id, cardId));
}

// "Tolak & tutup". Tidak ada pesan yang dikirim.
export async function rejectCard(
  ctx: TenantContext,
  cardId: string,
  salesUserId: string,
  reason: string,
  db: Database = getDb(),
) {
  const rejectReason = requireReason(reason);
  await db.transaction(async (tx) => {
    const sales = await getSalesUser(ctx, salesUserId, tx);
    const { request } = await lockOpenCard(ctx, cardId, tx);
    await tx.update(cards).set({ status: "REJECTED", rejectReason }).where(eq(cards.id, cardId));
    await tx.update(requests).set({ status: "REJECTED" }).where(eq(requests.id, request.id));
    await logDecision(ctx, { requestId: request.id }, sales.name, `Ditolak. Alasan: ${rejectReason}`, tx);
  });
}
