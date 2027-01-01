import { salesStep, timedSteps } from "@/lib/mock-data/agent-steps";
import { getItem } from "@/lib/mock-data/order-cards";
import { promotionMessage } from "@/lib/promotion-message";
import type {
  Message,
  ProcessStep,
  PromotionDraftItem,
  PromotionItem,
  PromotionStatus,
} from "@/lib/types";

const DAY_MS = 24 * 60 * 60 * 1000;
export const PROMOTION_VALID_MS = 7 * DAY_MS;

export type StoredPromotion = {
  id: string;
  customerId: string;
  items: PromotionDraftItem[];
  reason: string;
  status: PromotionStatus;
  sentAt: string | null;
  answer: string | null;
  note: string | null;
  steps: ProcessStep[];
};

type SeededPromotion = Pick<StoredPromotion, "customerId" | "reason" | "status"> & {
  items: [sku: string, discountPercent: number][];
  sentDaysAgo?: number;
  answer?: string;
  reply?: string;
  note?: string;
};

const SEEDED: SeededPromotion[] = [
  {
    customerId: "mawar",
    items: [["SPR-LTB-160", 10]],
    reason: "Sprei biru ada di semua pesanannya.",
    status: "PROPOSED",
  },
  {
    customerId: "cendana",
    items: [
      ["SPR-LTB-180", 10],
      ["BDC-LTB-160", 15],
    ],
    reason: "Sprei biru ada di 3 dari 3 pesanannya.",
    status: "PROPOSED",
  },
  {
    customerId: "anggrek",
    items: [["SPR-LTB-160", 10]],
    reason: "Sprei biru ukuran Queen ada di 3 dari 4 pesanannya.",
    status: "PROPOSED",
  },
  {
    customerId: "kenanga",
    items: [["SPR-LTB-160", 10]],
    reason: "Membeli sprei biru ukuran Queen 2 kali.",
    status: "SENT",
    sentDaysAgo: 3,
    note: "Disetujui Rani.",
  },
  {
    customerId: "teratai",
    items: [["BDC-LTB-160", 15]],
    reason: "Pernah membeli bedcover.",
    status: "SEND_FAILED",
    sentDaysAgo: 2,
    note: "Disetujui Rani.",
  },
  {
    customerId: "kenanga",
    items: [["BDC-LTB-160", 15]],
    reason: "Sering memesan ukuran Queen.",
    status: "USED",
    sentDaysAgo: 15,
    answer: "Mau",
    note: "Dipakai di INV-0436.",
  },
  {
    customerId: "anggrek",
    items: [["BDC-LTB-160", 15]],
    reason: "Pernah membeli bedcover.",
    status: "REJECTED_BY_SALES",
    note: "Ditolak Rani. Alasan: Pelanggan baru saja memesan",
  },
  {
    customerId: "kemuning",
    items: [["SPR-LTB-180", 10]],
    reason: "Sprei biru ukuran King ada di semua pesanannya.",
    status: "DECLINED",
    sentDaysAgo: 4,
    answer: "Tidak dulu",
    reply: "Baik Kak, terima kasih. Kabari saja kalau butuh.",
    note: "Dijawab pelanggan.",
  },
  {
    customerId: "dahlia",
    items: [["SPR-LTB-160", 10]],
    reason: "Sprei biru ada di semua pesanannya.",
    status: "EXPIRED",
    sentDaysAgo: 19,
    note: "Tidak dijawab pelanggan.",
  },
];

const store = globalThis as typeof globalThis & { mockPromotions?: StoredPromotion[] };

export function searchSteps(startedAt: number, workMs: number, reason: string) {
  return timedSteps(
    [
      ["plan", 800, "Cari stok lama, lalu cocokkan dengan riwayat pembelian setiap toko."],
      ["get_old_stock_candidates", 100, "Barang yang sudah lebih dari 180 hari di gudang."],
      ["get_purchase_history", 100, reason],
      ["propose_promotion", 1900, "Usulan tersimpan dan belum dikirim."],
    ],
    startedAt,
    workMs,
  );
}

function seed(): StoredPromotion[] {
  const now = Date.now();
  return SEEDED.map((promotion, index) => {
    const { customerId, items, reason, status, sentDaysAgo, answer, note } = promotion;
    const sentAt = sentDaysAgo ? now - sentDaysAgo * DAY_MS : null;
    return {
      id: `P-${index + 1}`,
      customerId,
      reason,
      status,
      items: items.map(([sku, discountPercent]) => ({ sku, discountPercent })),
      sentAt: sentAt ? new Date(sentAt).toISOString() : null,
      answer: answer ?? null,
      note: note ?? null,
      steps: searchSteps((sentAt ?? now) - 60 * 60 * 1000, 6000, reason),
    };
  });
}

export function getPromotionStore() {
  const promotions = (store.mockPromotions ??= seed());
  for (const promotion of promotions) {
    const open = promotion.status === "SENT" || promotion.status === "ACCEPTED";
    if (!open || Date.parse(validUntil(promotion)) > Date.now()) continue;
    promotion.status = "EXPIRED";
    promotion.note = "Lewat 7 hari tanpa dipakai.";
  }
  return promotions;
}

export function validUntil({ sentAt }: StoredPromotion) {
  const start = sentAt ? Date.parse(sentAt) : Date.now();
  return new Date(start + PROMOTION_VALID_MS).toISOString();
}

export function priceItem({ sku, discountPercent }: PromotionDraftItem): PromotionItem {
  const { name, price, ...stock } = getItem(sku);
  return {
    sku,
    discountPercent,
    itemName: name,
    unitPrice: price,
    offerPrice: price - Math.round((price * discountPercent) / 100),
    ...stock,
  };
}

// The sent promotions from before today, as they appear in the chat.
export function seededPromotionMessages(shop: { id: string; name: string }): Message[] {
  return getPromotionStore().flatMap((promotion, index): Message[] => {
    const { id, customerId, sentAt, items, status, answer } = promotion;
    if (customerId !== shop.id || !sentAt || status === "SEND_FAILED") return [];
    const message = (suffix: string, sender: Message["sender"], minutes: number, text: string) => ({
      id: `promotion-${id}${suffix}`,
      sender,
      text,
      createdAt: new Date(Date.parse(sentAt) + minutes * 60_000).toISOString(),
      deliveryStatus: sender === "SALES" ? ("READ" as const) : null,
    });
    const text = promotionMessage(shop.name, items.map(priceItem), validUntil(promotion));
    const reply = SEEDED[index]?.reply;
    return [
      { ...message("", "SALES", 0, text), promotionId: id },
      ...(answer ? [message("-answer", "CUSTOMER", 8, answer)] : []),
      ...(reply ? [message("-reply", "SALES", 12, reply)] : []),
    ];
  });
}

export function addPromotion(
  promotion: Pick<StoredPromotion, "customerId" | "items" | "reason" | "steps">,
) {
  const promotions = getPromotionStore();
  const added: StoredPromotion = {
    ...promotion,
    id: `P-${promotions.length + 1}`,
    status: "PROPOSED",
    sentAt: null,
    answer: null,
    note: null,
  };
  promotions.unshift(added);
  return added;
}

export function logPromotion(promotion: StoredPromotion, title: string, detail: string, by: string) {
  promotion.steps.push(salesStep(title, detail, by));
}
