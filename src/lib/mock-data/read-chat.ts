import { clearTopic, getTopicSku, setTopic } from "@/lib/mock-data/answer-cards";
import {
  findItem,
  getDefaultOffers,
  getOrderLines,
  redraftWithNote,
  setOrderDraft,
} from "@/lib/mock-data/order-cards";
import {
  getQuestionCard,
  redoQuestionWithNote,
  setQuestion,
} from "@/lib/mock-data/question-cards";
import { getItem, getSkus } from "@/lib/mock-data/stock";
import type { PastOrder, RequestLabel } from "@/lib/types";

// Imitates the agent that reads customer messages. The backend replaces this file.

const store = globalThis as typeof globalThis & { mockPendingItems?: Record<string, ReadItem[]> };

export type ReadItem = { words: string; name?: string; sku?: string; amount?: number; missing: string[] };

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

export function readItem(text: string): ReadItem | null {
  const words = text.trim();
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

export function readItems(text: string) {
  return splitItems(text)
    .map(readItem)
    .filter((item) => item !== null);
}

function isComplete(item: ReadItem): item is ReadItem & { sku: string; amount: number } {
  return item.sku !== undefined && item.amount !== undefined;
}

function draftOrder(
  customerId: string,
  items: (ReadItem & { sku: string; amount: number })[],
  termToRemember?: { term: string; productName: string },
) {
  delete store.mockPendingItems?.[customerId];
  setOrderDraft(customerId, {
    termToRemember,
    lines: items.map(({ sku, amount, words }, index) => ({
      id: String(index + 1),
      sku,
      requested: amount,
      customerWords: words,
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

// What the open request already holds, before a promotion answer is added to it.
export function getOpenItems(customerId: string, lastText: string): ReadItem[] {
  const lines = getOrderLines(customerId);
  if (!lines.length) return store.mockPendingItems?.[customerId] ?? readItems(lastText);
  return lines.map((line) => ({
    words: line.customerWords ?? "",
    sku: line.sku,
    amount: line.quantity ?? line.requested,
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
  delete store.mockPendingItems?.[customerId];
  if (COMPLAINT.test(text)) return "MANUAL";
  if (SMALL_TALK.test(text.trim())) {
    setTopic(customerId, { type: "small-talk" });
    return "QUESTION";
  }
  if (ORDER_STATUS.test(text)) {
    answerOrderStatus(customerId, latestOrder);
    return "QUESTION";
  }

  const items = readItems(text);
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
    const sku = items[0] && findItem(items[0].words);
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
  const items = pending.map((item) => {
    if (isComplete(item)) return item;
    const completed = readItem(`${item.words} ${answer}`);
    if (!completed) return item;
    if (!item.name && completed.name) {
      termToRemember = {
        term: item.words.replace(/\b(kak|sprei|bedcover|king|queen|ya|\d+)\b/gi, "").trim(),
        productName: completed.name.replace(/ (King|Queen)$/, ""),
      };
    }
    return { ...completed, words: item.words };
  });
  if (items.every(isComplete)) draftOrder(customerId, items, termToRemember);
  else askAbout(customerId, items);
}

// Adds a new message to a request that is still open.
export function readFollowUp(customerId: string, text: string) {
  const pending = store.mockPendingItems?.[customerId];
  if (pending) return readAnswer(customerId, pending, text);
  if (getQuestionCard(customerId)) return redoQuestionWithNote(customerId, text);

  const items = readItems(text);
  if (!items.length || !items.every(isComplete)) return redraftWithNote(customerId, text);
  const kept = getOpenItems(customerId, "").filter(
    (line) => !items.some((item) => item.sku === line.sku),
  );
  draftOrAsk(customerId, [...kept, ...items]);
}
