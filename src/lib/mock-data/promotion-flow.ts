import { formatDayAndShortMonth } from "@/lib/format";
import { salesStep, toolStep } from "@/lib/mock-data/agent-steps";
import { addPromotionMessage, listShops } from "@/lib/mock-data/chats";
import { addShopWithPhone, findShopProblem } from "@/lib/mock-data/customers";
import { MAX_OFFER_PERCENT } from "@/lib/mock-data/order-cards";
import {
  addProduct,
  findProductProblem,
  getItem,
  getItemOptions,
  isItem,
} from "@/lib/mock-data/stock";
import { listShopOrders } from "@/lib/mock-data/orders";
import {
  PROMOTION_VALID_MS,
  acceptsPromotions,
  addPromotion,
  getPromotionStore,
  logPromotion,
  priceItem,
  promotionMessageId,
  searchSteps,
  validUntil,
  type StoredPromotion,
} from "@/lib/mock-data/promotions";
import { promotionMessage } from "@/lib/promotion-message";
import type {
  NewPromotion,
  NewPromotionProblem,
  Promotion,
  PromotionDraftItem,
  PromotionItem,
  PromotionProduct,
  PromotionSearch,
  PromotionShop,
} from "@/lib/types";

const SALES_NAME = "Rani";
const DAY_MS = 24 * 60 * 60 * 1000;
const VERY_OLD_STOCK_DAYS = 270;
const REPEAT_AFTER_MS = 30 * DAY_MS;
const SEARCH_MS = 5000;
const MAX_PROPOSALS = 3;
const MAX_ITEMS = 5;

const store = globalThis as typeof globalThis & {
  mockPromotionSearch?: { day: string; startedAt: number; foundCount: number | null };
};

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" });

function isOpen({ status }: StoredPromotion) {
  return ["PROPOSED", "SENT", "SEND_FAILED", "ACCEPTED"].includes(status);
}

function isProposed(customerId: string) {
  return getPromotionStore().some(
    (promotion) => promotion.customerId === customerId && promotion.status === "PROPOSED",
  );
}

function openItems(customerId: string) {
  return getPromotionStore()
    .filter((promotion) => promotion.customerId === customerId && isOpen(promotion))
    .flatMap(({ id, items }) => items.map(({ sku }) => ({ sku, promotionId: id })));
}

function findPromotion(id: string) {
  return getPromotionStore().find((promotion) => promotion.id === id);
}

function blockedReason(promotion: StoredPromotion): Promotion["blockedReason"] {
  if (!acceptsPromotions(promotion.customerId)) return "OPTED_OUT";
  const outOfStock = promotion.items.some(({ sku }) => getItem(sku).freeStock < 1);
  return outOfStock ? "OUT_OF_STOCK" : null;
}

function toPromotion(promotion: StoredPromotion): Promotion {
  const { id, customerId, sentAt, status, reason, answer, note, sentWithReply } = promotion;
  const shop = listShops().find((other) => other.id === customerId);
  const items = promotion.items.map(priceItem);
  const sent = shop?.messages.find((message) => message.id === promotion.messageId);
  return {
    id,
    reason,
    answer,
    note,
    sentWithReply,
    sentAt,
    customerId,
    customerName: shop?.name ?? customerId,
    status,
    items,
    validUntil: sentAt && status !== "SEND_FAILED" ? validUntil(promotion) : null,
    message:
      sent?.text ??
      promotionMessage(
        shop?.name ?? customerId,
        items,
        // The seven days start again when a failed message is resent.
        validUntil({ ...promotion, sentAt: null }),
      ),
    deliveryStatus: status === "SEND_FAILED" ? "FAILED" : (sent?.deliveryStatus ?? null),
    steps: promotion.steps.filter((step) => Date.parse(step.at) <= Date.now()),
    blockedReason: blockedReason(promotion),
  };
}

// The more orders with the same kind of item and size, the better the match.
function matchItem(customerId: string, sku: string) {
  const words = getItem(sku).name.split(" ");
  const kind = words[0];
  const size = words.at(-1);
  const orders = listShopOrders(customerId).filter(
    (order) => order.shippingStatus !== "CANCELLED",
  );
  const count = (matches: (words: string[]) => boolean) =>
    orders.filter((order) => order.lines.some((line) => matches(line.itemName.split(" ")))).length;
  const sameKind = count((other) => other[0] === kind);
  const sameSize = count((other) => other[0] === kind && other.at(-1) === size);
  const described = sameSize ? `${kind} ukuran ${size}` : kind;
  return {
    sku,
    score: sameSize * 10 + sameKind,
    reason: `${described} ada di ${sameSize || sameKind} dari ${orders.length} pesanannya.`,
  };
}

function findProposals() {
  const oldItems = getItemOptions()
    .filter(({ sku }) => getItem(sku).oldFreeStock > 0)
    .map(({ sku }) => sku);
  return listShops()
    .filter((shop) => !shop.hasOpenRequest && acceptsPromotions(shop.id))
    .filter((shop) => !isProposed(shop.id))
    .flatMap(({ id }) => {
      const recent = getPromotionStore()
        .filter(
          ({ customerId, sentAt }) =>
            customerId === id && sentAt && Date.now() - Date.parse(sentAt) < REPEAT_AFTER_MS,
        )
        .flatMap(({ items }) => items.map(({ sku }) => sku));
      const skipped = [...recent, ...openItems(id).map(({ sku }) => sku)];
      const [best] = oldItems
        .filter((sku) => !skipped.includes(sku))
        .map((sku) => matchItem(id, sku))
        .sort((a, b) => b.score - a.score);
      return best?.score ? [{ customerId: id, ...best }] : [];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_PROPOSALS);
}

function runSearch(): PromotionSearch {
  const today = dayKey.format(new Date());
  // The first visit of a new day starts a search by itself.
  if (store.mockPromotionSearch && store.mockPromotionSearch.day !== today) startSearch();
  const search = (store.mockPromotionSearch ??= { day: today, startedAt: 0, foundCount: 0 });
  if (search.foundCount === null && Date.now() - search.startedAt >= SEARCH_MS) {
    const proposals = findProposals();
    search.foundCount = proposals.length;
    for (const { customerId, sku, reason } of proposals.reverse()) {
      const discountPercent = getItem(sku).daysInWarehouse > VERY_OLD_STOCK_DAYS ? 15 : 10;
      addPromotion({
        customerId,
        items: [{ sku, discountPercent }],
        reason,
        steps: searchSteps(search.startedAt, SEARCH_MS, reason),
      });
    }
  }
  return { running: search.foundCount === null, foundCount: search.foundCount ?? 0 };
}

function startSearch() {
  if (store.mockPromotionSearch?.foundCount === null) return;
  const now = Date.now();
  store.mockPromotionSearch = { day: dayKey.format(now), startedAt: now, foundCount: null };
}

export async function searchPromotions(): Promise<void> {
  startSearch();
}

export async function getPromotions(): Promise<{
  promotions: Promotion[];
  shops: PromotionShop[];
  products: PromotionProduct[];
  search: PromotionSearch;
  // For a message that is sent now.
  validUntil: string;
}> {
  const shops = listShops();
  const search = runSearch();
  return {
    search,
    validUntil: new Date(Date.now() + PROMOTION_VALID_MS).toISOString(),
    promotions: getPromotionStore().map(toPromotion),
    shops: shops
      .map(({ id, name }) => ({
        id,
        name,
        acceptsPromotions: acceptsPromotions(id),
        openItems: openItems(id),
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    products: getItemOptions()
      .map(({ sku, itemName }) => {
        const { price, freeStock, onHand, daysInWarehouse } = getItem(sku);
        return { sku, itemName, unitPrice: price, freeStock, onHand, daysInWarehouse };
      })
      .sort((a, b) => b.daysInWarehouse - a.daysInWarehouse),
  };
}

function areValidItems(customerId: string, items: PromotionDraftItem[], promotionId?: string) {
  const taken = openItems(customerId).filter((item) => item.promotionId !== promotionId);
  return (
    items.length > 0 &&
    items.length <= MAX_ITEMS &&
    new Set(items.map(({ sku }) => sku)).size === items.length &&
    items.every(
      ({ sku, discountPercent }) =>
        isItem(sku) &&
        getItem(sku).freeStock > 0 &&
        discountPercent <= MAX_OFFER_PERCENT &&
        !taken.some((item) => item.sku === sku),
    )
  );
}

export async function pricePromotion(items: PromotionDraftItem[]): Promise<PromotionItem[]> {
  return items.filter(({ sku }) => isItem(sku)).map(priceItem);
}

// Null when the items can no longer be used.
// Nothing is saved when one part cannot be used.
export async function createPromotion({
  shop,
  product,
  items,
}: NewPromotion): Promise<{ id: string } | { problem: NewPromotionProblem }> {
  const isNewShop = "name" in shop;
  const shopId = isNewShop ? "" : shop.id;
  const knownItems = items.filter(({ sku }) => sku !== product?.sku);
  const allowed =
    isNewShop || (listShops().some(({ id }) => id === shopId) && acceptsPromotions(shopId));
  const validItems =
    items.length <= MAX_ITEMS &&
    (product
      ? items.length === knownItems.length + 1 &&
        items.every(({ discountPercent }) => discountPercent <= MAX_OFFER_PERCENT) &&
        (!knownItems.length || areValidItems(shopId, knownItems))
      : areValidItems(shopId, items));
  const problem =
    (product && findProductProblem(product)) ||
    (isNewShop && findShopProblem(shop.name, shop.phone)) ||
    (!allowed || !validItems ? "CHANGED" : null);
  if (problem) return { problem };

  if (product) addProduct(product);
  const customerId = isNewShop ? addShopWithPhone(shop.name, shop.phone)?.id : shopId;
  if (!customerId) return { problem: "SHOP_TAKEN" };
  const { id } = addPromotion({
    customerId,
    items,
    reason: `Dipilih sendiri oleh ${SALES_NAME}.`,
    steps: [salesStep("Dibuat sales", "Belum dikirim ke pelanggan.", SALES_NAME)],
  });
  return { id };
}

export async function changePromotion(id: string, items: PromotionDraftItem[]): Promise<boolean> {
  const promotion = findPromotion(id);
  if (promotion?.status !== "PROPOSED") return false;
  if (!areValidItems(promotion.customerId, items, id)) return false;
  const kept = items.some(({ sku }) => promotion.items.some((item) => item.sku === sku));
  if (!kept) promotion.reason = `Dipilih sendiri oleh ${SALES_NAME}.`;
  promotion.items = items;
  const detail = items
    .map(({ sku, discountPercent }) => `${getItem(sku).name} ${discountPercent}%`)
    .join(", ");
  logPromotion(promotion, "Diubah sales", `${detail}.`, SALES_NAME);
  return true;
}

function today() {
  return formatDayAndShortMonth(new Date().toISOString());
}

// Sends the message only if it is still the one that sales saw.
export async function sendPromotion(id: string, expectedMessage: string): Promise<boolean> {
  const promotion = findPromotion(id);
  if (!promotion || !["PROPOSED", "SEND_FAILED"].includes(promotion.status)) return false;
  const { message, blockedReason: blocked } = toPromotion(promotion);
  if (blocked || message !== expectedMessage) return false;
  const resent = promotion.status === "SEND_FAILED";
  promotion.messageId = promotionMessageId(id);
  addPromotionMessage(promotion.customerId, id, promotion.messageId, message);
  promotion.status = "SENT";
  promotion.sentAt = new Date().toISOString();
  promotion.note = `${resent ? "Dikirim ulang" : "Disetujui"} ${SALES_NAME}, ${today()}`;
  const title = resent ? "Dikirim ulang sales" : "Disetujui sales";
  logPromotion(promotion, title, "Pesan dikirim sesuai pratinjau.", SALES_NAME);
  promotion.steps.push(toolStep(["send_promotion", 300, "Promosi terkirim."], Date.now()));
  return true;
}

export async function rejectPromotion(id: string, reason: string): Promise<boolean> {
  const promotion = findPromotion(id);
  if (promotion?.status !== "PROPOSED") return false;
  promotion.status = "REJECTED_BY_SALES";
  promotion.note = `Ditolak ${SALES_NAME}, ${today()}. Alasan: ${reason}`;
  logPromotion(promotion, "Ditolak sales", `Alasan: ${reason}`, SALES_NAME);
  return true;
}

export async function restorePromotion(id: string): Promise<boolean> {
  const promotion = findPromotion(id);
  if (promotion?.status !== "REJECTED_BY_SALES") return false;
  const taken = openItems(promotion.customerId).map(({ sku }) => sku);
  if (promotion.items.some(({ sku }) => taken.includes(sku))) return false;
  promotion.status = "PROPOSED";
  promotion.note = null;
  logPromotion(promotion, "Dikembalikan ke usulan", "Belum dikirim ke pelanggan.", SALES_NAME);
  return true;
}
