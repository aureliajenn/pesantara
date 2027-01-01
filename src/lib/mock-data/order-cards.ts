import { formatDate, formatRupiah } from "@/lib/format";
import type { OrderCard, OrderCardLine, OrderEdit, OrderReply, StockWarning } from "@/lib/types";

// Stands in for the server: stock, prices and discounts are calculated here, never in components.

type Shop = { id: string; name: string; discount: number };

type DraftLine = {
  id: string;
  sku: string;
  requested: number;
  // Set when sales changes the amount.
  quantity?: number;
  customerWords?: string;
  learnedTerm?: string;
  offerPercent?: number;
};

type Draft = {
  lines: DraftLine[];
  offers?: { sku: string; percent: number; reason: string }[];
  termToRemember?: { term: string; productName: string };
  note?: string;
};

const OFFER_VALID_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_OFFER_PERCENT = 15;

type CatalogItem = { name: string; price: number; onHand: number; locked: number; days: number };

const CATALOG: Record<string, CatalogItem> = {
  "SPR-MLB-180": { name: "Sprei Melati Biru King", price: 200_000, onHand: 40, locked: 15, days: 45 },
  "SPR-MLB-160": { name: "Sprei Melati Biru Queen", price: 180_000, onHand: 40, locked: 10, days: 60 },
  "SPR-MWB-180": { name: "Sprei Mawar Biru King", price: 205_000, onHand: 22, locked: 4, days: 72 },
  "SPR-MWB-160": { name: "Sprei Mawar Biru Queen", price: 185_000, onHand: 18, locked: 6, days: 38 },
  "SPR-LTB-180": { name: "Sprei Laut Biru King", price: 200_000, onHand: 16, locked: 0, days: 205 },
  "SPR-LTB-160": { name: "Sprei Laut Biru Queen", price: 180_000, onHand: 24, locked: 0, days: 240 },
  "BDC-SNJ-180": { name: "Bedcover Senja King", price: 350_000, onHand: 35, locked: 5, days: 95 },
  "BDC-SNJ-160": { name: "Bedcover Senja Queen", price: 320_000, onHand: 8, locked: 8, days: 110 },
  "BDC-LTB-160": { name: "Bedcover Laut Biru Queen", price: 310_000, onHand: 14, locked: 0, days: 285 },
  "SRB-AWN-50": { name: "Sarung Bantal Awan 50x70", price: 35_000, onHand: 60, locked: 0, days: 195 },
};

const DRAFTS: Record<string, Draft> = {
  mawar: {
    lines: [
      { id: "1", sku: "SPR-MLB-180", requested: 20, customerWords: "sprei bunga biru 20" },
      { id: "2", sku: "BDC-SNJ-180", requested: 10, customerWords: "bedcover senja king 10" },
    ],
    offers: [{ sku: "SPR-LTB-160", percent: 10, reason: "Sering membeli sprei biru" }],
    termToRemember: { term: "bunga biru", productName: "Sprei Melati Biru" },
  },
  kenanga: {
    lines: [
      { id: "1", sku: "SPR-MLB-180", requested: 10, customerWords: "sprei melati biru king 10" },
      { id: "2", sku: "SPR-MWB-160", requested: 20, customerWords: "mawar biru queen 20" },
    ],
    offers: [
      {
        sku: "SPR-LTB-160",
        percent: 10,
        reason: "Pengganti sejenis dan seukuran untuk Mawar Biru yang kurang",
      },
    ],
  },
  kamboja: {
    lines: [
      {
        id: "1",
        sku: "SPR-MWB-180",
        requested: 6,
        customerWords: "mawar king 6",
        learnedTerm: "mawar",
      },
      { id: "2", sku: "BDC-SNJ-160", requested: 3, customerWords: "bedcover senja queen 3" },
    ],
  },
};

const store = globalThis as typeof globalThis & {
  mockLockedStock?: Record<string, number>;
  mockEditedDrafts?: Record<string, Draft>;
};

function getDraft(customerId: string): Draft | undefined {
  return store.mockEditedDrafts?.[customerId] ?? DRAFTS[customerId];
}

function freeStock(sku: string) {
  return CATALOG[sku].onHand - CATALOG[sku].locked - (store.mockLockedStock?.[sku] ?? 0);
}

export function lockStock(lines: { sku: string; quantity: number }[]) {
  const locked = (store.mockLockedStock ??= {});
  for (const { sku, quantity } of lines) locked[sku] = (locked[sku] ?? 0) + quantity;
}

function percentOf(amount: number, percent: number) {
  return Math.round((amount * percent) / 100);
}

function draftQuantity(line: DraftLine) {
  return Math.max(0, Math.min(line.quantity ?? line.requested, freeStock(line.sku)));
}

function stockWarnings(line: DraftLine, waitingShops: Shop[]): StockWarning[] {
  const { sku, requested } = line;
  const available = freeStock(sku);
  if (available < 1) return [{ type: "OUT_OF_STOCK", requested }];

  const quantity = draftQuantity(line);
  const warnings: StockWarning[] = [];
  if (available < requested && quantity === available) warnings.push({ type: "LOW_STOCK", requested, available });
  for (const shop of waitingShops) {
    const other = getDraft(shop.id)?.lines.find((otherLine) => otherLine.sku === sku);
    if (!other) continue;
    const wanted = draftQuantity(other);
    const remaining = available - wanted;
    if (remaining < quantity) {
      warnings.push({ type: "SHARED_STOCK", customerName: shop.name, quantity: wanted, remaining });
    }
  }
  return warnings;
}

export function buildOrderCard(shop: Shop, waitingShops: Shop[]): OrderCard | null {
  const draft = getDraft(shop.id);
  return draft ? buildFromDraft(draft, shop, waitingShops) : null;
}

function buildFromDraft(draft: Draft, shop: Shop, waitingShops: Shop[]): OrderCard {
  const lines = draft.lines.map((line): OrderCardLine => {
    const { name, price } = CATALOG[line.sku];
    const quantity = draftQuantity(line);
    const amount = quantity * price;
    return {
      id: line.id,
      sku: line.sku,
      itemName: name,
      quantity,
      unitPrice: price,
      amount,
      offerDiscount: line.offerPercent
        ? { percent: line.offerPercent, amount: percentOf(amount, line.offerPercent) }
        : null,
      freeStock: freeStock(line.sku),
      customerWords: line.customerWords ?? null,
      learnedTerm: line.learnedTerm ?? null,
      warnings: stockWarnings(line, waitingShops),
    };
  });
  const subtotal = lines.reduce(
    (sum, line) => sum + line.amount - (line.offerDiscount?.amount ?? 0),
    0,
  );
  const discountAmount = percentOf(subtotal, shop.discount);
  const total = subtotal - discountAmount;

  return {
    revision: JSON.stringify([
      lines.map((line) => [line.sku, line.quantity]),
      (draft.offers ?? []).map((offer) => [offer.sku, offer.percent]),
      draft.note ?? "",
      total,
    ]),
    lines,
    note: draft.note ?? null,
    subtotal,
    discountAmount,
    total,
    offers: (draft.offers ?? []).map(({ sku, percent, reason }) => ({
      sku,
      itemName: CATALOG[sku].name,
      discountPercent: percent,
      reason,
      daysInWarehouse: CATALOG[sku].days,
      validUntil: new Date(Date.now() + OFFER_VALID_MS).toISOString(),
      unitPrice: CATALOG[sku].price,
      offerPrice: CATALOG[sku].price - percentOf(CATALOG[sku].price, percent),
    })),
    termToRemember: draft.termToRemember ?? null,
    itemOptions: Object.entries(CATALOG).map(([sku, { name }]) => ({
      sku,
      itemName: name,
      freeStock: freeStock(sku),
    })),
    maxOfferPercent: MAX_OFFER_PERCENT,
  };
}

function productName(sku: string) {
  return CATALOG[sku].name.replace(/ (King|Queen|\d+x\d+)$/, "");
}

// A product replaced by sales becomes a term to remember (F05 rule 1).
function suggestTerm(original: Draft, lines: DraftLine[]): Draft["termToRemember"] {
  for (const line of lines) {
    const before = original.lines.find((other) => other.id === line.id);
    if (!before?.customerWords || productName(before.sku) === productName(line.sku)) continue;
    const known = original.termToRemember?.term;
    const term =
      known && before.customerWords.includes(known)
        ? known
        : before.customerWords.toLowerCase().replace(/\b(king|queen|\d+)\b/g, "").trim();
    return { term, productName: productName(line.sku) };
  }
  return original.termToRemember;
}

function applyEdit(customerId: string, edit: OrderEdit): Draft | null {
  const original = DRAFTS[customerId];
  const skus = edit.lines.map((line) => line.sku);
  const valid =
    original &&
    skus.length > 0 &&
    new Set(skus).size === skus.length &&
    edit.lines.every(
      ({ sku, quantity }) => sku in CATALOG && quantity >= 1 && quantity <= freeStock(sku),
    ) &&
    edit.offers.every(({ percent }) => percent <= MAX_OFFER_PERCENT);
  if (!valid) return null;

  const lines = edit.lines.map(({ id, sku, quantity }): DraftLine => {
    const before = original.lines.find((line) => line.id === id);
    if (!before) return { id, sku, quantity, requested: quantity };
    return before.sku === sku
      ? { ...before, quantity }
      : { id, sku, quantity, requested: before.requested, customerWords: before.customerWords };
  });
  return {
    lines,
    offers: (original.offers ?? []).flatMap((offer) => {
      const kept = edit.offers.find(({ sku }) => sku === offer.sku);
      return kept && !skus.includes(offer.sku) ? [{ ...offer, percent: kept.percent }] : [];
    }),
    termToRemember: suggestTerm(original, lines),
    note: edit.note || undefined,
  };
}

export function previewOrderCard(shop: Shop, waitingShops: Shop[], edit: OrderEdit) {
  const draft = applyEdit(shop.id, edit);
  return draft && buildFromDraft(draft, shop, waitingShops);
}

export function saveOrderDraft(customerId: string, edit: OrderEdit) {
  const draft = applyEdit(customerId, edit);
  if (draft) (store.mockEditedDrafts ??= {})[customerId] = draft;
  return draft !== null;
}

export function buildOrderReply(card: OrderCard, shop: Shop): OrderReply {
  const incomplete = card.lines.some((line) =>
    line.warnings.some((warning) => warning.type === "LOW_STOCK"),
  );
  const opening = incomplete
    ? "Sebagian barangnya sedang terbatas, Kak. Yang bisa kami siapkan:"
    : "Baik, pesanannya kami siapkan ya. Ini rinciannya:";
  const items = card.lines.map((line) => {
    const discount = line.offerDiscount;
    const amount = formatRupiah(line.amount - (discount?.amount ?? 0));
    const detail = discount ? ` (diskon tawaran ${discount.percent}%)` : "";
    return `${line.quantity} × ${line.itemName}, ${amount}${detail}`;
  });

  return {
    body: [
      opening,
      "",
      ...items,
      `Potongan ${shop.name} ${shop.discount}%, ${formatRupiah(-card.discountAmount)}`,
      `Total ${formatRupiah(card.total)}`,
    ].join("\n"),
    offers: card.offers.map((offer) => ({
      sku: offer.sku,
      itemName: offer.itemName,
      text: `Ada juga ${offer.itemName} dengan diskon ${offer.discountPercent}%, berlaku sampai ${formatDate(offer.validUntil)}.`,
    })),
  };
}
