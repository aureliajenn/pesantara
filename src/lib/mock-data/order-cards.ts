import type { OrderCard, OrderCardOffer } from "@/lib/types";

const OFFER_VALID_MS = 7 * 24 * 60 * 60 * 1000;

function oldStockOffer(reason: string): OrderCardOffer {
  return {
    sku: "SPR-LTB-160",
    itemName: "Sprei Laut Biru Queen",
    discountPercent: 10,
    reason,
    daysInWarehouse: 240,
    validUntil: new Date(Date.now() + OFFER_VALID_MS).toISOString(),
    unitPrice: 180_000,
    offerPrice: 162_000,
  };
}

// Amounts are written out because the server calculates them, not the frontend.
const ORDER_CARDS: Record<string, () => OrderCard> = {
  mawar: () => ({
    lines: [
      {
        sku: "SPR-MLB-180",
        itemName: "Sprei Melati Biru King",
        quantity: 20,
        unitPrice: 200_000,
        amount: 4_000_000,
        offerDiscount: null,
        freeStock: 25,
        customerWords: "sprei bunga biru 20",
        learnedTerm: null,
        warnings: [
          { type: "SHARED_STOCK", customerName: "Toko Kenanga", quantity: 10, remaining: 15 },
        ],
      },
      {
        sku: "BDC-SNJ-180",
        itemName: "Bedcover Senja King",
        quantity: 10,
        unitPrice: 350_000,
        amount: 3_500_000,
        offerDiscount: null,
        freeStock: 30,
        customerWords: "bedcover senja king 10",
        learnedTerm: null,
        warnings: [],
      },
    ],
    note: null,
    subtotal: 7_500_000,
    discountAmount: 450_000,
    total: 7_050_000,
    offers: [oldStockOffer("Sering membeli sprei biru")],
    termToRemember: { term: "bunga biru", productName: "Sprei Melati Biru" },
  }),
  kenanga: () => ({
    lines: [
      {
        sku: "SPR-MLB-180",
        itemName: "Sprei Melati Biru King",
        quantity: 10,
        unitPrice: 200_000,
        amount: 2_000_000,
        offerDiscount: null,
        freeStock: 25,
        customerWords: "sprei melati biru king 10",
        learnedTerm: null,
        warnings: [
          { type: "SHARED_STOCK", customerName: "Toko Mawar", quantity: 20, remaining: 5 },
        ],
      },
      {
        sku: "SPR-MWB-160",
        itemName: "Sprei Mawar Biru Queen",
        quantity: 12,
        unitPrice: 185_000,
        amount: 2_220_000,
        offerDiscount: null,
        freeStock: 12,
        customerWords: "mawar biru queen 20",
        learnedTerm: null,
        warnings: [{ type: "LOW_STOCK", requested: 20, available: 12 }],
      },
    ],
    note: null,
    subtotal: 4_220_000,
    discountAmount: 126_600,
    total: 4_093_400,
    offers: [oldStockOffer("Pengganti sejenis dan seukuran untuk Mawar Biru yang kurang")],
    termToRemember: null,
  }),
  kamboja: () => ({
    lines: [
      {
        sku: "SPR-MWB-180",
        itemName: "Sprei Mawar Biru King",
        quantity: 6,
        unitPrice: 205_000,
        amount: 1_230_000,
        offerDiscount: null,
        freeStock: 18,
        customerWords: "mawar king 6",
        learnedTerm: "mawar",
        warnings: [],
      },
      {
        sku: "BDC-SNJ-160",
        itemName: "Bedcover Senja Queen",
        quantity: 0,
        unitPrice: 320_000,
        amount: 0,
        offerDiscount: null,
        freeStock: 0,
        customerWords: "bedcover senja queen 3",
        learnedTerm: null,
        warnings: [{ type: "OUT_OF_STOCK", requested: 3 }],
      },
    ],
    note: null,
    subtotal: 1_230_000,
    discountAmount: 36_900,
    total: 1_193_100,
    offers: [],
    termToRemember: null,
  }),
};

export function getOrderCard(customerId: string): OrderCard | null {
  return ORDER_CARDS[customerId]?.() ?? null;
}
