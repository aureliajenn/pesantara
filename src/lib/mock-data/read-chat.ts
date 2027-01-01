import { clearTopic, getTopicSku, setTopic } from "@/lib/mock-data/answer-cards";
import {
  findItem,
  getDefaultOffers,
  getOrderLines,
  hasOrderDraft,
  redraftWithNote,
  setOrderDraft,
} from "@/lib/mock-data/order-cards";
import { findTerm, listShopTerms, termFrom, type ShopTerm } from "@/lib/mock-data/learned-terms";
import {
  getQuestionCard,
  redoQuestionWithNote,
  setQuestion,
} from "@/lib/mock-data/question-cards";
import { getItem, getSkus } from "@/lib/mock-data/stock";
import type { PastOrder, RequestLabel } from "@/lib/types";

// Imitates the agent that reads customer messages. The backend replaces this file.

const store = globalThis as typeof globalThis & { mockPendingItems?: Record<string, ReadItem[]> };

export type ReadItem = {
  words: string;
  name?: string;
  sku?: string;
  amount?: number;
  missing: string[];
  learnedTerm?: string;
};

export const COMPLAINT = /cacat|retur|rusak|robek|komplain|salah kirim/i;
const SMALL_TALK = /^(makasih|terima ?kasih|oke|ok|sip|siap)\b[^\d]*$/i;
const ORDER_STATUS = /(sudah|udah|kapan).*(dikirim|sampai|jalan)|status pesanan/i;
const PATTERN = /\b(melati|mawar|laut|senja|awan)\b/i;
const AMBIGUOUS = /\bbunga\b/i;

export function readAmount(text: string) {
  const amount = text.replace(/\b(180|160)(\s*x\s*200)?\b/gi, "").match(/\b\d+\b/)?.[0];
  return amount ? Number(amount) : undefined;
}

// Products that sales added later are found by their full name.
function findNamedItem(text: string) {
  const words = text.toLowerCase().split(/\s+/);
  const has = (name: string) => name.toLowerCase().split(" ").every((word) => words.includes(word));
  const skus = getSkus().filter((sku) => has(getItem(sku).productName));
  if (!skus.length) return null;
  const sku = skus.length === 1 ? skus[0] : skus.find((other) => has(getItem(other).variant));
  return sku
    ? { name: getItem(sku).name, sku, missing: [] }
    : { name: getItem(skus[0]).productName, missing: ["Ukuran"] };
}

// A term stands for a product, never for its size.
function readTerm(words: string, terms: ShopTerm[]): ReadItem | null {
  const known = findTerm(words, terms);
  if (!known) return null;
  const { rest, skus, productName, term } = known;
  const size = /\b(king|180)\b/.test(rest) ? "king" : /\b(queen|160)\b/.test(rest) ? "queen" : null;
  const variantOf = (sku: string) => getItem(sku).variant.toLowerCase();
  const only = skus.length === 1 && !size && !/^(king|queen)$/.test(variantOf(skus[0])) ? skus[0] : undefined;
  const sku = skus.find((other) => (size ? variantOf(other) === size : rest.includes(` ${variantOf(other)} `))) ?? only;
  const amount = readAmount(rest);
  return {
    words,
    name: sku ? getItem(sku).name : productName,
    sku,
    amount,
    missing: [...(sku ? [] : ["Ukuran"]), ...(amount ? [] : ["Jumlah"])],
    learnedTerm: term,
  };
}

export function readItem(text: string, terms: ShopTerm[] = []): ReadItem | null {
  const words = text.trim();
  const learned = readTerm(words, terms);
  if (learned) return learned;
  const amount = readAmount(words);
  const pattern = words.match(PATTERN)?.[0];
  if (!pattern) {
    const named = findNamedItem(words);
    if (named) return { words, amount, ...named, missing: [...named.missing, ...(amount ? [] : ["Jumlah"])] };
    if (!AMBIGUOUS.test(words)) return null;
    return { words, amount, missing: ["Produk"] };
  }

  const type = /\b(bedcover|bed cover|bc)\b/i.test(words)
    ? "bedcover"
    : /^awan$/i.test(pattern)
      ? "sarung bantal"
      : /^senja$/i.test(pattern)
        ? "bedcover"
        : "sprei";
  const size = /\b(king|180)\b/i.test(words)
    ? "king"
    : /\b(queen|160)\b/i.test(words)
      ? "queen"
      : type === "sarung bantal"
        ? "50x70"
        : "";
  const sku = findItem(`${type} ${pattern} ${size}`);
  if (!sku) return null;
  const name = size ? getItem(sku).name : getItem(sku).productName;
  const missing = [...(size ? [] : ["Ukuran"]), ...(amount ? [] : ["Jumlah"])];
  return { words, name, sku: size ? sku : undefined, amount, missing };
}

export function splitItems(text: string) {
  return text.split(/,|;|\n|\+|\bsama\b|\bdan\b/i);
}

function readItems(text: string, terms: ShopTerm[]) {
  return splitItems(text)
    .map((part) => readItem(part, terms))
    .filter((item) => item !== null);
}

function isComplete(item: ReadItem): item is ReadItem & { sku: string; amount: number } {
  return item.sku !== undefined && item.amount !== undefined;
}

function forgetPendingItems(customerId: string) {
  delete (store.mockPendingItems ??= {})[customerId];
}

function draftOrder(
  customerId: string,
  items: (ReadItem & { sku: string; amount: number })[],
  termToRemember?: { term: string; productName: string },
) {
  forgetPendingItems(customerId);
  setOrderDraft(customerId, {
    termToRemember,
    lines: items.map(({ sku, amount, words, learnedTerm }, index) => ({
      id: String(index + 1),
      sku,
      requested: amount,
      customerWords: words,
      learnedTerm,
    })),
    offers: getDefaultOffers(customerId).filter(
      (offer) => !items.some((item) => item.sku === offer.sku),
    ),
  });
}

function askAbout(customerId: string, items: ReadItem[]) {
  (store.mockPendingItems ??= {})[customerId] = items;
  const unclear = items.filter((item) => !isComplete(item));
  setQuestion(customerId, {
    unclear: unclear.map((item) =>
      item.name
        ? `${item.name}: ${item.missing.join(" dan ").toLowerCase()} belum disebut.`
        : `“${item.words}” bisa berarti lebih dari satu barang.`,
    ),
    question: unclear
      .map((item) => {
        if (!item.name) {
          return `Untuk ${item.words}, maksudnya Melati Biru atau Mawar Biru? Ukurannya King 180x200 atau Queen 160x200?`;
        }
        const size = item.missing.includes("Ukuran")
          ? "ukurannya King 180x200 atau Queen 160x200"
          : "";
        const amount = item.missing.includes("Jumlah") ? "mau pesan berapa buah" : "";
        return `Untuk ${item.name}, ${[size, amount].filter(Boolean).join(", dan ")}?`;
      })
      .join(" "),
  });
}

export function draftOrAsk(customerId: string, items: ReadItem[]) {
  if (items.every(isComplete)) draftOrder(customerId, items);
  else askAbout(customerId, items);
}

// The seeded question of Toko Anggrek is answered like any other question.
function getPendingItems(customerId: string): ReadItem[] | undefined {
  if (hasOrderDraft(customerId)) return undefined;
  store.mockPendingItems ??= { anggrek: readItems("sprei bunga biru 5", []) };
  return store.mockPendingItems[customerId];
}

// What the open request already holds, before a promotion answer is added to it.
export function getOpenItems(customerId: string, lastText: string): ReadItem[] {
  const lines = getOrderLines(customerId);
  if (!lines.length) {
    return getPendingItems(customerId) ?? readItems(lastText, listShopTerms(customerId));
  }
  return lines.map((line) => ({
    words: line.customerWords ?? "",
    sku: line.sku,
    amount: line.quantity ?? line.requested,
    learnedTerm: line.learnedTerm,
    missing: [],
  }));
}

function answerOrderStatus(customerId: string, latestOrder: PastOrder | undefined) {
  if (!latestOrder) return setTopic(customerId, { type: "unknown" });
  const { orderNumber, lines, shippingStatus } = latestOrder;
  const items = lines.map((line) => `${line.quantity} × ${line.itemName}`).join(", ");
  const status = {
    PREPARING: { name: "Disiapkan", text: "sedang kami siapkan" },
    SHIPPED: { name: "Dikirim", text: "sudah kami kirim" },
    RECEIVED: { name: "Diterima", text: "sudah diterima" },
    CANCELLED: { name: "Dibatalkan", text: "sudah dibatalkan" },
  }[shippingStatus];
  setTopic(customerId, {
    type: "ready",
    card: {
      title: "Tanya status pesanan",
      facts: [
        { label: "Pesanan terakhir", value: orderNumber, source: "dari sistem" },
        { label: "Isi pesanan", value: items, source: "dari sistem" },
        { label: "Pengiriman", value: status.name, source: "dari sistem" },
      ],
      missing: null,
      answer: `Halo Kak. Pesanan ${orderNumber} (${items}) ${status.text}. Ada lagi yang bisa kami bantu?`,
      replyNeeded: true,
    },
  });
}

export function readNewRequest(
  customerId: string,
  text: string,
  latestOrder: PastOrder | undefined,
): RequestLabel {
  forgetPendingItems(customerId);
  if (COMPLAINT.test(text)) return "MANUAL";
  if (SMALL_TALK.test(text.trim())) {
    setTopic(customerId, { type: "small-talk" });
    return "QUESTION";
  }
  if (ORDER_STATUS.test(text)) {
    answerOrderStatus(customerId, latestOrder);
    return "QUESTION";
  }

  const items = readItems(text, listShopTerms(customerId));
  const amount = readAmount(text);
  const previousSku = getTopicSku(customerId);
  if (!items.length && amount && previousSku) {
    draftOrder(customerId, [{ words: text, sku: previousSku, amount, missing: [] }]);
    clearTopic(customerId);
    return "ORDER";
  }
  const asksPrice = /\bharga|\bberapa\b/i.test(text);
  const asksStock = /\b(ada|ready|stok|masih)\b/i.test(text);
  if (!amount && (asksPrice || asksStock || !items.length)) {
    const sku = items[0] && (items[0].sku ?? findItem(items[0].name ?? items[0].words));
    setTopic(
      customerId,
      sku ? { type: asksPrice ? "price" : "stock", sku } : { type: "unknown" },
    );
    return "QUESTION";
  }

  if (!items.length) {
    setQuestion(customerId, null);
  } else if (items.every(isComplete)) {
    draftOrder(customerId, items);
  } else {
    askAbout(customerId, items);
  }
  return "ORDER";
}

// Reads each unclear item again together with the customer's answer.
function readAnswer(customerId: string, pending: ReadItem[], answer: string) {
  let termToRemember: { term: string; productName: string } | undefined;
  const terms = listShopTerms(customerId);
  const items = pending.map((item) => {
    if (isComplete(item)) return item;
    const completed = readItem(`${item.words} ${answer}`, terms);
    if (!completed) return item;
    if (!item.name && completed.name) {
      const term = termFrom(item.words);
      const productName = completed.name.replace(/ (King|Queen)$/, "");
      if (term) termToRemember = { term, productName };
    }
    return { ...completed, words: item.words };
  });
  if (items.every(isComplete)) draftOrder(customerId, items, termToRemember);
  else askAbout(customerId, items);
}

// Adds a new message to a request that is still open.
export function readFollowUp(customerId: string, text: string) {
  const pending = getPendingItems(customerId);
  if (pending) return readAnswer(customerId, pending, text);
  if (getQuestionCard(customerId)) return redoQuestionWithNote(customerId, text);

  const items = readItems(text, listShopTerms(customerId));
  if (!items.length || !items.every(isComplete)) return redraftWithNote(customerId, text);
  const kept = getOpenItems(customerId, "").filter(
    (line) => !items.some((item) => item.sku === line.sku),
  );
  draftOrAsk(customerId, [...kept, ...items]);
}
