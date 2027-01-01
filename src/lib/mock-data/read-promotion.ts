import { findItem, getItem } from "@/lib/mock-data/order-cards";
import { setTopic } from "@/lib/mock-data/answer-cards";
import { setQuestion } from "@/lib/mock-data/question-cards";
import {
  COMPLAINT,
  draftOrAsk,
  readAmount,
  readItem,
  splitItems,
  type ReadItem,
} from "@/lib/mock-data/read-chat";

// Imitates the agent that reads answers to a promotion. The backend replaces this file.

export type PromotionAnswer =
  | { type: "ACCEPTED"; items: ReadItem[] }
  | { type: "DECLINED" }
  | { type: "QUESTION"; sku: string; about: "price" | "stock" };

const STOP =
  /\b(jangan|jgn|stop|berhenti|(ng|eng)?ga?k? usah|tidak usah)\b[^.?!]{0,28}\b(promo|promosi|penawaran|iklan)/i;
const NO = /^\s*((ng|eng)?gak?|(ng|eng)gak|tidak|belum|jangan)\b/i;
const YES = /^\s*(mau|iya|ya|boleh|oke|ok|siap)\b/i;
const QUESTION = /\?|\b(ada|ready|stok|masih|harga|berapa)\b/i;
const TYPES = /\b(sprei|bedcover|sarung)\b/i;

const store = globalThis as typeof globalThis & {
  // Set while the customer is asked which promoted items to send, and how many.
  mockPromotionQuestions?: Record<string, { skus: string[]; kept: ReadItem[] }>;
};

export function isPromotionStop(text: string) {
  return STOP.test(text);
}

function productName(sku: string) {
  return getItem(sku).name.replace(/ (King|Queen)$/, "");
}

// Fills in what the customer leaves out, such as the size, from the promoted items.
function readPromotedItem(text: string, skus: string[]): ReadItem | null {
  const item = readItem(text);
  if (item?.sku || (item && !item.name)) return item;
  const amount = readAmount(text);
  const type = text.match(TYPES)?.[0].toLowerCase();
  const matches = skus.filter((sku) =>
    item
      ? productName(sku) === item.name
      : !type || getItem(sku).name.toLowerCase().startsWith(type),
  );
  if (!amount || matches.length !== 1) return item;
  return { words: text.trim(), name: getItem(matches[0]).name, sku: matches[0], amount, missing: [] };
}

function readPromotedItems(text: string, skus: string[]) {
  return splitItems(text)
    .map((part) => readPromotedItem(part, skus))
    .filter((item) => item !== null);
}

// Null when the message is not about the promotion.
export function readPromotionAnswer(text: string, skus: string[]): PromotionAnswer | null {
  if (COMPLAINT.test(text)) return null;
  const items = readPromotedItems(text, skus);
  if (items.some((item) => item.amount)) {
    const promoted = items.some((item) => item.sku && skus.includes(item.sku));
    return promoted ? { type: "ACCEPTED", items } : null;
  }
  if (NO.test(text)) return { type: "DECLINED" };
  if (QUESTION.test(text)) {
    const about = /\bharga|\bberapa\b/i.test(text) ? "price" : "stock";
    return { type: "QUESTION", sku: findItem(text, skus[0]) ?? skus[0], about };
  }
  return YES.test(text) ? { type: "ACCEPTED", items: [] } : null;
}

export function draftPromotionOrder(
  customerId: string,
  skus: string[],
  items: ReadItem[],
  kept: ReadItem[],
) {
  if (items.length) {
    const others = kept.filter((line) => !items.some((item) => item.sku === line.sku));
    return draftOrAsk(customerId, [...others, ...items]);
  }
  const several = skus.length > 1;
  setQuestion(customerId, {
    unclear: [
      `Pelanggan menerima promosi ${skus.map((sku) => getItem(sku).name).join(" dan ")}, tetapi ${several ? "barang dan jumlahnya" : "jumlahnya"} belum disebut.`,
    ],
    question: several
      ? "Siap Kak, mau barang yang mana dan berapa pcs?"
      : "Siap Kak, mau dikirim berapa pcs?",
  });
  (store.mockPromotionQuestions ??= {})[customerId] = { skus, kept };
}

export function thankForAnswer(customerId: string, stopped = false) {
  setTopic(customerId, {
    type: "ready",
    card: {
      title: stopped ? "Berhenti menerima promosi" : "Pelanggan menolak promosi",
      facts: stopped
        ? [{ label: "Izin promosi", value: "Tidak menerima promosi", source: "baru dicatat" }]
        : [],
      missing: null,
      answer: stopped
        ? "Baik Kak, kami tidak akan mengirim promosi lagi."
        : "Baik Kak, terima kasih. Kabari saja kalau butuh.",
      replyNeeded: false,
    },
  });
}

export function clearPromotionQuestion(customerId: string) {
  delete store.mockPromotionQuestions?.[customerId];
}

// Reads the answer to "berapa pcs". Returns null when no such question is open.
export function readPromotionAmount(
  customerId: string,
  text: string,
): "READ" | "WITHDRAWN" | null {
  const question = store.mockPromotionQuestions?.[customerId];
  if (!question) return null;
  const items = readPromotedItems(text, question.skus);
  if (!items.length && NO.test(text)) {
    clearPromotionQuestion(customerId);
    if (question.kept.length) draftOrAsk(customerId, question.kept);
    return "WITHDRAWN";
  }
  if (!items.length) return "READ";
  clearPromotionQuestion(customerId);
  draftPromotionOrder(customerId, question.skus, items, question.kept);
  return "READ";
}
