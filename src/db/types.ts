// Bentuk data bersama (docs/pesantara-backend-role.id.md, bagian 4).

export type TenantContext = {
  workspaceId: string;
  companyId: string;
};

export type DraftOrderLine = {
  sourceText: string;
  sku: string;
  requestedQty: number;
  // Lebih kecil dari requestedQty jika stok bebas kurang.
  proposedQty: number;
  // Diisi jika sales menentukan jumlahnya sendiri.
  editedQty?: number;
  learnedTerm?: string;
};

export type PricedLine = DraftOrderLine & {
  itemName: string;
  freeStock: number;
  unitPrice: number;
  offerPercent: number;
  offerDiscount: number;
  // Promosi yang memberi diskon pada baris ini.
  promotionId?: string;
  lineTotal: number;
  competingDraftsWarning?: string;
  stockWarning?: string;
};

export type Quote = {
  lines: PricedLine[];
  subtotal: number;
  customerDiscountPercent: number;
  customerDiscountAmount: number;
  total: number;
};

export type ReplyOffer = {
  sku: string;
  discountPercent: number;
  daysInStock: number;
  reason: string;
};

export type TermSuggestion = {
  term: string;
  productId: string;
};

export type Fact = { label: string; value: string; source: string };

export type CardContent =
  | { type: "QUESTION"; replyText: string; unsureOrder?: boolean }
  | { type: "ANSWER"; replyText?: string; dataNotFound?: boolean; facts: Fact[] }
  | {
      type: "ORDER";
      fromPromotionId?: string;
      quote: Quote;
      offers: ReplyOffer[];
      note?: string;
      termSuggestions: TermSuggestion[];
    }
  | {
      type: "ORDER_CHANGE";
      orderId: string;
      action: "UPDATE" | "CANCEL";
      quote?: Quote;
      reason?: string;
    };

// Batch yang diambil saat pesanan dikirim, agar dapat dikembalikan dengan tanggal aslinya.
export type ShippedBatch = { arrivedAt: string; quantity: number };
