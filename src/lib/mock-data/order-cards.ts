import { formatDate, formatRupiah } from "@/lib/format";
import type { OrderCard, OrderCardLine, OrderReply, StockWarning } from "@/lib/types";

// Stands in for the server: stock, prices and discounts are calculated here, never in components.

type Shop = { id: string; name: string; discount: number };

type Draft = {
  lines: {
    sku: string;
    requested: number;
    customerWords: string;
    learnedTerm?: string;
    offerPercent?: number;
  }[];
  offers?: { sku: string; percent: number; reason: string }[];
  termToRemember?: { term: string; productName: string };
  note?: string;
};

const OFFER_VALID_MS = 7 * 24 * 60 * 60 * 1000;

const CATALOG: Record<
  string,
  { name: string; price: number; onHand: number; locked: number; days: number }
> = {
  "SPR-MLB-180": { name: "Sprei Melati Biru King", price: 200_000, onHand: 40, locked: 15, days: 45 },
  "SPR-MWB-180": { name: "Sprei Mawar Biru King", price: 205_000, onHand: 22, locked: 4, days: 72 },
  "SPR-MWB-160": { name: "Sprei Mawar Biru Queen", price: 185_000, onHand: 18, locked: 6, days: 38 },
  "SPR-LTB-160": { name: "Sprei Laut Biru Queen", price: 180_000, onHand: 24, locked: 0, days: 240 },
  "BDC-SNJ-180": { name: "Bedcover Senja King", price: 350_000, onHand: 35, locked: 5, days: 95 },
  "BDC-SNJ-160": { name: "Bedcover Senja Queen", price: 320_000, onHand: 8, locked: 8, days: 110 },
};

const DRAFTS: Record<string, Draft> = {
  mawar: {
    lines: [
      { sku: "SPR-MLB-180", requested: 20, customerWords: "sprei bunga biru 20" },
      { sku: "BDC-SNJ-180", requested: 10, customerWords: "bedcover senja king 10" },
    ],
    offers: [{ sku: "SPR-LTB-160", percent: 10, reason: "Sering membeli sprei biru" }],
    termToRemember: { term: "bunga biru", productName: "Sprei Melati Biru" },
  },
  kenanga: {
    lines: [
      { sku: "SPR-MLB-180", requested: 10, customerWords: "sprei melati biru king 10" },
      { sku: "SPR-MWB-160", requested: 20, customerWords: "mawar biru queen 20" },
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
      { sku: "SPR-MWB-180", requested: 6, customerWords: "mawar king 6", learnedTerm: "mawar" },
      { sku: "BDC-SNJ-160", requested: 3, customerWords: "bedcover senja queen 3" },
    ],
  },
};

const store = globalThis as typeof globalThis & { mockLockedStock?: Record<string, number> };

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

function stockWarnings(sku: string, requested: number, waitingShops: Shop[]): StockWarning[] {
  const available = freeStock(sku);
  if (available < 1) return [{ type: "OUT_OF_STOCK", requested }];

  const quantity = Math.min(requested, available);
  const warnings: StockWarning[] = [];
  if (quantity < requested) warnings.push({ type: "LOW_STOCK", requested, available });
  for (const shop of waitingShops) {
    const line = DRAFTS[shop.id]?.lines.find((other) => other.sku === sku);
    if (!line) continue;
    const wanted = Math.min(line.requested, available);
    const remaining = available - wanted;
    if (remaining < quantity) {
      warnings.push({ type: "SHARED_STOCK", customerName: shop.name, quantity: wanted, remaining });
    }
  }
  return warnings;
}

export function buildOrderCard(shop: Shop, waitingShops: Shop[]): OrderCard | null {
  const draft = DRAFTS[shop.id];
  if (!draft) return null;

  const lines = draft.lines.map((line): OrderCardLine => {
    const { name, price } = CATALOG[line.sku];
    const quantity = Math.max(0, Math.min(line.requested, freeStock(line.sku)));
    const amount = quantity * price;
    return {
      sku: line.sku,
      itemName: name,
      quantity,
      unitPrice: price,
      amount,
      offerDiscount: line.offerPercent
        ? { percent: line.offerPercent, amount: percentOf(amount, line.offerPercent) }
        : null,
      freeStock: freeStock(line.sku),
      customerWords: line.customerWords,
      learnedTerm: line.learnedTerm ?? null,
      warnings: stockWarnings(line.sku, line.requested, waitingShops),
    };
  });
  const subtotal = lines.reduce(
    (sum, line) => sum + line.amount - (line.offerDiscount?.amount ?? 0),
    0,
  );
  const discountAmount = percentOf(subtotal, shop.discount);
  const total = subtotal - discountAmount;

  return {
    revision: JSON.stringify([...lines.map((line) => [line.sku, line.quantity]), total]),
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
  };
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
