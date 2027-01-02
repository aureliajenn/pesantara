import { formatShortDate, formatRupiah } from "@/lib/format";
import { termFrom } from "@/lib/mock-data/learned-terms";
import { readAmount } from "@/lib/mock-data/read-amount";
import { getItem, getItemOptions, getSkus, isItem } from "@/lib/mock-data/stock";
import type {
  OrderCard,
  OrderCardLine,
  OrderEdit,
  OrderReply,
  PromotionDraftItem,
  StockWarning,
} from "@/lib/types";

// Stands in for the server: stock, prices and discounts are calculated here, never in components.

type Shop = {
  id: string;
  name: string;
  discount: number;
  acceptsPromotions: boolean;
  // From promotions the shop can still use.
  activeOffers: PromotionDraftItem[];
};

type WaitingShop = Pick<Shop, "id" | "name">;

type DraftLine = {
  id: string;
  sku: string;
  requested: number;
  // Set when sales changes the amount.
  quantity?: number;
  customerWords?: string;
  learnedTerm?: string;
};

type Draft = {
  lines: DraftLine[];
  offers?: { sku: string; percent: number; reason: string }[];
  termToRemember?: { term: string; productName: string };
  note?: string;
};

const OFFER_VALID_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_OFFER_PERCENT = 15;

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
  melur: {
    lines: [{ id: "1", sku: "SPR-MWB-180", requested: 10, customerWords: "oke kirim 10" }],
  },
};

const store = globalThis as typeof globalThis & {
  mockAgentDrafts?: Record<string, Draft | null>;
  mockEditedDrafts?: Record<string, Draft>;
};

function agentDraft(customerId: string): Draft | undefined {
  const draft = store.mockAgentDrafts?.[customerId];
  return draft === undefined ? DRAFTS[customerId] : (draft ?? undefined);
}

function getDraft(customerId: string): Draft | undefined {
  return store.mockEditedDrafts?.[customerId] ?? agentDraft(customerId);
}

function percentOf(amount: number, percent: number) {
  return Math.round((amount * percent) / 100);
}

function draftQuantity(line: DraftLine) {
  return Math.max(0, Math.min(line.quantity ?? line.requested, getItem(line.sku).freeStock));
}

function stockWarnings(line: DraftLine, waitingShops: WaitingShop[]): StockWarning[] {
  const { sku, requested } = line;
  const available = getItem(sku).freeStock;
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

// Prices items that are not drafted yet, as an order card would.
export function priceItems(shop: Shop, items: { sku: string; amount: number }[]) {
  const lines = items.map(({ sku, amount }, index) => ({
    id: String(index),
    sku,
    requested: amount,
  }));
  return buildFromDraft({ lines }, shop, []);
}

export function buildOrderCard(shop: Shop, waitingShops: WaitingShop[]): OrderCard | null {
  const draft = getDraft(shop.id);
  return draft ? buildFromDraft(draft, shop, waitingShops) : null;
}

function buildFromDraft(draft: Draft, shop: Shop, waitingShops: WaitingShop[]): OrderCard {
  const isActive = (sku: string) => shop.activeOffers.some((offer) => offer.sku === sku);
  const offers = (draft.offers ?? []).filter(
    ({ sku }) => shop.acceptsPromotions && !isActive(sku),
  );
  const lines = draft.lines.map((line): OrderCardLine => {
    const { name, price } = getItem(line.sku);
    const percent = shop.activeOffers.find(({ sku }) => sku === line.sku)?.discountPercent;
    const quantity = draftQuantity(line);
    const amount = quantity * price;
    return {
      id: line.id,
      sku: line.sku,
      itemName: name,
      quantity,
      unitPrice: price,
      amount,
      offerDiscount: percent ? { percent, amount: percentOf(amount, percent) } : null,
      freeStock: getItem(line.sku).freeStock,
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
      offers.map((offer) => [offer.sku, offer.percent]),
      draft.note ?? "",
      total,
    ]),
    lines,
    note: draft.note ?? null,
    subtotal,
    discountAmount,
    total,
    offers: offers.map(({ sku, percent, reason }) => ({
      sku,
      itemName: getItem(sku).name,
      discountPercent: percent,
      reason,
      daysInWarehouse: getItem(sku).daysInWarehouse,
      validUntil: new Date(Date.now() + OFFER_VALID_MS).toISOString(),
      unitPrice: getItem(sku).price,
      offerPrice: getItem(sku).price - percentOf(getItem(sku).price, percent),
    })),
    termToRemember: draft.termToRemember ?? null,
    itemOptions: getItemOptions(),
    maxOfferPercent: MAX_OFFER_PERCENT,
    fromPromotion: lines.some((line) => line.offerDiscount),
  };
}

// A product replaced by sales becomes a term to remember (F05 rule 1).
function suggestTerm(original: Draft, lines: DraftLine[]): Draft["termToRemember"] {
  for (const line of lines) {
    const before = original.lines.find((other) => other.id === line.id);
    if (!before?.customerWords || getItem(before.sku).productName === getItem(line.sku).productName) continue;
    const known = original.termToRemember?.term;
    const term =
      known && before.customerWords.includes(known)
        ? known
        : (before.learnedTerm ?? termFrom(before.customerWords));
    if (term) return { term, productName: getItem(line.sku).productName };
  }
  return original.termToRemember;
}

function applyEdit(customerId: string, edit: OrderEdit): Draft | null {
  const original = agentDraft(customerId);
  const skus = edit.lines.map((line) => line.sku);
  const valid =
    original &&
    skus.length > 0 &&
    new Set(skus).size === skus.length &&
    edit.lines.every(
      ({ sku, quantity }) => isItem(sku) && quantity >= 1 && quantity <= getItem(sku).freeStock,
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

export function previewOrderCard(shop: Shop, waitingShops: WaitingShop[], edit: OrderEdit) {
  const draft = applyEdit(shop.id, edit);
  return draft && buildFromDraft(draft, shop, waitingShops);
}

export function saveOrderDraft(customerId: string, edit: OrderEdit) {
  const draft = applyEdit(customerId, edit);
  if (draft) (store.mockEditedDrafts ??= {})[customerId] = draft;
  return draft !== null;
}

export function buildOrderReply(card: OrderCard, shop: Pick<Shop, "name" | "discount">): OrderReply {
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
    orderTotal: card.total,
    offers: card.offers.map((offer) => ({
      sku: offer.sku,
      itemName: offer.itemName,
      discountPercent: offer.discountPercent,
      reason: offer.reason,
      text: `Ada juga ${offer.itemName} dengan diskon ${offer.discountPercent}%, berlaku sampai ${formatShortDate(offer.validUntil)}.`,
    })),
  };
}

function withoutNegation(note: string) {
  return note.toLowerCase().replace(/\b(bukan|jangan)\s+(yang\s+)?\S+/g, "");
}

function matchingWords(note: string, sku: string) {
  const words: string[] = withoutNegation(note).match(/[a-z]+/g) ?? [];
  return getItem(sku).name
    .toLowerCase()
    .split(" ")
    .filter((word) => words.includes(word)).length;
}

// The item that fits the note best, preferring items close to the current one.
export function findItem(note: string, currentSku?: string, taken: string[] = []) {
  const current = currentSku ? getItem(currentSku).name.split(" ") : [];
  const rank = (sku: string) =>
    matchingWords(note, sku) * 10 +
    getItem(sku).name.split(" ").filter((word) => current.includes(word)).length;
  return getSkus()
    .filter((sku) => !taken.includes(sku) && matchingWords(note, sku) > 0)
    .sort((a, b) => rank(b) - rank(a))[0];
}

export function getOrderLines(customerId: string) {
  return getDraft(customerId)?.lines ?? [];
}

export function getDefaultOffers(customerId: string) {
  return DRAFTS[customerId]?.offers ?? [];
}

export function hasOrderDraft(customerId: string) {
  return agentDraft(customerId) !== undefined;
}

// Imitates the agent: reads a product, a size and an amount from the note and changes one line.
export function redraftWithNote(customerId: string, note: string) {
  const draft = getDraft(customerId);
  if (!draft) return;
  const amount = readAmount(withoutNegation(note));
  const score = (sku: string) => matchingWords(note, sku);
  const target = draft.lines.reduce((best, line) =>
    score(line.sku) > score(best.sku) ? line : best,
  );
  const taken = draft.lines.filter((line) => line !== target).map((line) => line.sku);
  const sku = findItem(note, target.sku, taken) ?? target.sku;

  const lines = draft.lines.map((line): DraftLine => {
    if (line !== target) return line;
    const requested = amount ?? line.quantity ?? line.requested;
    const learnedTerm = sku === line.sku ? line.learnedTerm : undefined;
    return { id: line.id, sku, requested, customerWords: line.customerWords, learnedTerm };
  });
  setOrderDraft(customerId, { ...draft, lines });
}

export function setOrderDraft(customerId: string, draft: Draft | null) {
  (store.mockAgentDrafts ??= {})[customerId] = draft;
  delete store.mockEditedDrafts?.[customerId];
}
