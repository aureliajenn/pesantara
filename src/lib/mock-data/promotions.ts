import { formatDayAndShortMonth } from "@/lib/format";
import { salesStep, timedSteps } from "@/lib/mock-data/agent-steps";
import { getItem } from "@/lib/mock-data/stock";
import { promotionMessage } from "@/lib/promotion-message";
import type {
  Message,
  ProcessStep,
  PromotionConsent,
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
  // The message in the chat that holds the promotion.
  messageId: string | null;
  sentWithReply: boolean;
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
  // Ends the note with the day on which it was sent.
  noteWithDate?: boolean;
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
    customerId: "cempaka",
    items: [["SPR-LTB-180", 10]],
    reason: "Sprei biru ukuran King ada di semua pesanannya.",
    status: "SENT",
    sentDaysAgo: 3,
    note: "Disetujui Rani", noteWithDate: true,
  },
  {
    customerId: "teratai",
    items: [["BDC-LTB-160", 15]],
    reason: "Pernah membeli bedcover.",
    status: "SEND_FAILED",
    sentDaysAgo: 2,
    note: "Disetujui Rani", noteWithDate: true,
  },
  {
    customerId: "kenanga",
    items: [["BDC-LTB-160", 15]],
    reason: "Sering memesan ukuran Queen.",
    status: "USED",
    sentDaysAgo: 15,
    answer: "Mau",
    note: "Dipakai di INV-0436",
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
    note: "Dijawab pelanggan", noteWithDate: true,
  },
  {
    customerId: "dahlia",
    items: [["SPR-LTB-160", 10]],
    reason: "Sprei biru ada di semua pesanannya.",
    status: "EXPIRED",
    sentDaysAgo: 19,
    note: "Tidak dijawab pelanggan",
  },
];

const store = globalThis as typeof globalThis & {
  mockPromotions?: StoredPromotion[];
  mockPromotionCount?: number;
  // Shops without an entry accept promotions.
  mockPromotionConsent?: Record<string, PromotionConsent>;
};

export function promotionMessageId(promotionId: string) {
  return `promotion-${promotionId}`;
}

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
    const sentDay =
      promotion.noteWithDate && sentAt
        ? `, ${formatDayAndShortMonth(new Date(sentAt).toISOString())}`
        : "";
    return {
      id: `P-${index + 1}`,
      customerId,
      reason,
      status,
      items: items.map(([sku, discountPercent]) => ({ sku, discountPercent })),
      sentAt: sentAt ? new Date(sentAt).toISOString() : null,
      messageId: promotionMessageId(`P-${index + 1}`),
      sentWithReply: false,
      answer: answer ?? null,
      note: note ? note + sentDay : null,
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
    promotion.note = "Lewat 7 hari tanpa dipakai";
  }
  return promotions;
}

export function validUntil({ sentAt }: StoredPromotion) {
  const start = sentAt ? Date.parse(sentAt) : Date.now();
  return new Date(start + PROMOTION_VALID_MS).toISOString();
}

export function priceItem({ sku, discountPercent }: PromotionDraftItem): PromotionItem {
  const { name, price, onHand, freeStock, daysInWarehouse } = getItem(sku);
  return {
    sku,
    discountPercent,
    itemName: name,
    unitPrice: price,
    offerPrice: price - Math.round((price * discountPercent) / 100),
    onHand,
    freeStock,
    daysInWarehouse,
  };
}

// The sent promotions from before today, as they appear in the chat.
export function seededPromotionMessages(shop: { id: string; name: string }): Message[] {
  return getPromotionStore().flatMap((promotion, index): Message[] => {
    const { id, customerId, sentAt, items, status, answer } = promotion;
    if (customerId !== shop.id || !sentAt || status === "SEND_FAILED") return [];
    const message = (suffix: string, sender: Message["sender"], minutes: number, text: string) => ({
      id: `${promotionMessageId(id)}${suffix}`,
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
  store.mockPromotionCount = (store.mockPromotionCount ?? SEEDED.length) + 1;
  const added: StoredPromotion = {
    ...promotion,
    id: `P-${store.mockPromotionCount}`,
    status: "PROPOSED",
    sentAt: null,
    messageId: null,
    sentWithReply: false,
    answer: null,
    note: null,
  };
  promotions.unshift(added);
  return added;
}

export function logPromotion(promotion: StoredPromotion, title: string, detail: string, by: string) {
  promotion.steps.push(salesStep(title, detail, by));
}

export function acceptsPromotions(customerId: string) {
  return getPromotionConsent(customerId)?.accepts ?? true;
}

export function getPromotionConsent(customerId: string): PromotionConsent | null {
  return store.mockPromotionConsent?.[customerId] ?? null;
}

export function setPromotionConsent(customerId: string, accepts: boolean, source: string) {
  const consent = { accepts, source, recordedAt: new Date().toISOString() };
  (store.mockPromotionConsent ??= {})[customerId] = consent;
  if (accepts) return;
  for (const promotion of usablePromotions(customerId)) {
    promotion.status = "DECLINED";
    promotion.note = "Toko berhenti menerima promosi";
  }
}

function usablePromotions(customerId: string) {
  return getPromotionStore().filter(
    (promotion) =>
      promotion.customerId === customerId && ["SENT", "ACCEPTED"].includes(promotion.status),
  );
}

export function activeOffers(customerId: string): PromotionDraftItem[] {
  return usablePromotions(customerId).flatMap(({ items }) => items);
}

// The promotion a message can be an answer to. An offer inside a reply has no answer of its own.
export function findSentPromotion(customerId: string, messageId: string | undefined) {
  return usablePromotions(customerId).find(
    ({ status, sentWithReply, ...promotion }) =>
      status === "SENT" && !sentWithReply && promotion.messageId === messageId,
  );
}

export function recordAnswer(
  promotion: StoredPromotion,
  status: "ACCEPTED" | "DECLINED",
  text: string,
  shopName: string,
) {
  promotion.status = status;
  promotion.answer = text;
  promotion.note = `Dijawab pelanggan, ${formatDayAndShortMonth(new Date().toISOString())}`;
  logPromotion(promotion, "Dijawab pelanggan", text, shopName);
}

// The customer first accepted a promotion and then changed their mind.
export function withdrawAnswer(customerId: string, text: string, shopName: string) {
  const accepted = usablePromotions(customerId).filter(({ status }) => status === "ACCEPTED");
  for (const promotion of accepted) recordAnswer(promotion, "DECLINED", text, shopName);
}

export function stopPromotions(customerId: string, text: string, shopName: string) {
  for (const promotion of usablePromotions(customerId)) {
    recordAnswer(promotion, "DECLINED", text, shopName);
  }
  setPromotionConsent(customerId, false, "Diminta toko lewat chat");
}

// One order can use the discounts of a promotion once.
export function markPromotionsUsed(customerId: string, skus: string[], orderNumber: string) {
  for (const promotion of usablePromotions(customerId)) {
    if (!promotion.items.some(({ sku }) => skus.includes(sku))) continue;
    promotion.status = "USED";
    promotion.note = `Dipakai di ${orderNumber}`;
    logPromotion(promotion, "Dipakai", `Diskonnya masuk ke ${orderNumber}.`, "Sistem");
  }
}

// An offer starts to count when the reply that holds it is sent.
export function addSentOffer(
  customerId: string,
  offer: PromotionDraftItem & { reason: string },
  messageId: string,
  orderNumber: string,
) {
  const { sku, discountPercent, reason } = offer;
  // The same item cannot wait in another promotion for this shop.
  store.mockPromotions = getPromotionStore().flatMap((promotion) => {
    const waiting = ["PROPOSED", "SEND_FAILED"].includes(promotion.status);
    if (promotion.customerId !== customerId || !waiting) return [promotion];
    const items = promotion.items.filter((item) => item.sku !== sku);
    return items.length ? [{ ...promotion, items }] : [];
  });
  const promotion = addPromotion({
    customerId,
    items: [{ sku, discountPercent }],
    reason,
    steps: [],
  });
  promotion.status = "SENT";
  promotion.sentAt = new Date().toISOString();
  promotion.messageId = messageId;
  promotion.sentWithReply = true;
  promotion.note = `Dikirim bersama balasan ${orderNumber}`;
  logPromotion(promotion, "Dikirim sales", promotion.note, "Rani");
}
