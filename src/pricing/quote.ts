import { and, asc, eq, ne } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { AppError } from "@/db/errors";
import { cards, customers, requests } from "@/db/schema";
import type { DraftOrderLine, PricedLine, Quote, TenantContext } from "@/db/types";
import { calculateLine, calculateTotals } from "./calculate";
import { getCustomer, getItems, type Item } from "./items";
import { getActiveOffers, type ActiveOffer } from "./offers";

export type WaitingDraft = { customerName: string; sku: string; quantity: number };

type QuoteInput = {
  lines: DraftOrderLine[];
  items: Map<string, Item>;
  customerDiscountPercent: number;
  offers?: ActiveOffer[];
  waitingDrafts?: WaitingDraft[];
};

function isCount(value: number, minimum: number) {
  return Number.isSafeInteger(value) && value >= minimum;
}

// Barang yang sama ditulis satu kali agar stoknya tidak dihitung dua kali.
export function mergeLines(lines: DraftOrderLine[]): DraftOrderLine[] {
  const merged = new Map<string, DraftOrderLine>();
  for (const line of lines) {
    if (!isCount(line.requestedQty, 1) || !isCount(line.proposedQty, 0)) {
      throw new AppError("INVALID_INPUT", "Jumlah harus berupa bilangan bulat di atas 0.");
    }
    const first = merged.get(line.sku);
    merged.set(
      line.sku,
      first
        ? {
            ...first,
            sourceText: [first.sourceText, line.sourceText].filter(Boolean).join("; "),
            requestedQty: first.requestedQty + line.requestedQty,
            proposedQty: first.proposedQty + line.proposedQty,
            learnedTerm: first.learnedTerm ?? line.learnedTerm,
          }
        : line,
    );
  }
  return [...merged.values()];
}

function describeStock(requested: number, proposed: number, freeStock: number) {
  if (freeStock < 1) return `Stok habis. Diminta ${requested}.`;
  if (freeStock < requested && proposed === freeStock) {
    return `Hanya tersedia ${freeStock} dari ${requested}.`;
  }
  return undefined;
}

// Muncul jika stok bebas tidak cukup untuk draf ini dan draf toko lain sekaligus (F02 aturan 4).
function describeWaitingDrafts(
  sku: string,
  quantity: number,
  freeStock: number,
  waitingDrafts: WaitingDraft[],
) {
  if (freeStock < 1) return undefined;
  const warnings = waitingDrafts
    .filter((draft) => draft.sku === sku && draft.quantity > 0)
    .filter((draft) => freeStock - draft.quantity < quantity)
    .map(
      (draft) =>
        `${draft.customerName} juga menunggu ${draft.quantity} buah barang ini. ` +
        `Kalau pesanannya disetujui, stok tersisa ${Math.max(0, freeStock - draft.quantity)}.`,
    );
  return warnings.length ? warnings.join(" ") : undefined;
}

// Seluruh aturan harga F02. Fungsi murni: semua data diberikan oleh pemanggil.
export function buildQuote(input: QuoteInput): Quote {
  const { items, customerDiscountPercent, offers = [], waitingDrafts = [] } = input;
  const lines = mergeLines(input.lines).map((line): PricedLine => {
    const item = items.get(line.sku);
    if (!item) throw new AppError("NOT_FOUND", `Barang ${line.sku} tidak ditemukan.`);
    const { itemName, freeStock, unitPrice } = item;
    const proposedQty = Math.min(line.proposedQty, freeStock);
    const offer = offers
      .filter(({ sku }) => sku === line.sku)
      .toSorted((a, b) => b.discountPercent - a.discountPercent)[0];
    return {
      sourceText: line.sourceText,
      sku: line.sku,
      requestedQty: line.requestedQty,
      proposedQty,
      editedQty: line.editedQty,
      learnedTerm: line.learnedTerm,
      itemName,
      freeStock,
      unitPrice,
      offerPercent: offer?.discountPercent ?? 0,
      promotionId: offer?.promotionId,
      ...calculateLine(proposedQty, unitPrice, offer?.discountPercent),
      stockWarning: describeStock(line.requestedQty, proposedQty, freeStock),
      competingDraftsWarning: describeWaitingDrafts(
        line.sku,
        proposedQty,
        freeStock,
        waitingDrafts,
      ),
    };
  });
  const totals = calculateTotals(
    lines.map(({ lineTotal }) => lineTotal),
    customerDiscountPercent,
  );
  return { lines, customerDiscountPercent, ...totals };
}

// Mengubah baris kartu kembali menjadi masukan agar dapat dihitung ulang dengan data terbaru.
export function toDraftLines(quote: Quote): DraftOrderLine[] {
  return quote.lines.map(({ sourceText, sku, requestedQty, editedQty, learnedTerm }) => ({
    sourceText,
    sku,
    requestedQty,
    proposedQty: editedQty ?? requestedQty,
    editedQty,
    learnedTerm,
  }));
}

// Barang di kartu pesanan toko lain yang masih menunggu persetujuan.
export async function getWaitingDrafts(
  ctx: TenantContext,
  exceptCustomerId: string,
  db: Database = getDb(),
): Promise<WaitingDraft[]> {
  const rows = await db
    .select({ customerName: customers.name, content: cards.content })
    .from(cards)
    .innerJoin(requests, eq(requests.id, cards.requestId))
    .innerJoin(customers, eq(customers.id, requests.customerId))
    .where(
      and(
        eq(cards.workspaceId, ctx.workspaceId),
        eq(customers.companyId, ctx.companyId),
        ne(customers.id, exceptCustomerId),
        eq(cards.type, "ORDER"),
        eq(cards.status, "PENDING"),
        eq(cards.requestVersion, requests.version),
        eq(requests.status, "WAITING_APPROVAL"),
      ),
    )
    .orderBy(asc(cards.createdAt));
  return rows.flatMap(({ customerName, content }) =>
    content.type === "ORDER"
      ? content.quote.lines.map(({ sku, proposedQty }) => ({
          customerName,
          sku,
          quantity: proposedQty,
        }))
      : [],
  );
}

// Dipakai agen saat menyiapkan kartu, dan dijalankan lagi setiap kali kartu berubah.
// Tidak mengunci stok.
export async function checkStockAndPrice(
  ctx: TenantContext,
  customerId: string,
  lines: DraftOrderLine[],
  db: Database = getDb(),
): Promise<Quote> {
  if (lines.length === 0) throw new AppError("INVALID_INPUT", "Pesanan belum berisi barang.");
  const customer = await getCustomer(ctx, customerId, db);
  const skus = [...new Set(lines.map(({ sku }) => sku))];
  const items = await getItems(ctx, skus, db);
  const offers = await getActiveOffers(ctx, customerId, db);
  const waitingDrafts = await getWaitingDrafts(ctx, customerId, db);
  return buildQuote({
    lines,
    items,
    customerDiscountPercent: customer.discountPercent,
    offers,
    waitingDrafts,
  });
}
