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
import { readRemainingLines } from "@/lib/mock-data/read-change";
import { readAmount, readInvalidAmount } from "@/lib/mock-data/read-amount";
import { getItem, getSkus } from "@/lib/mock-data/stock";
import type { PastOrder, RequestLabel } from "@/lib/types";

// Imitates the agent that reads customer messages. The backend replaces this file.

const store = globalThis as typeof globalThis & {
  mockPendingItems?: Record<string, ReadItem[]>;
  // Shops that did not say yet whether they want to order the pending items.
  mockDoubts?: Record<string, boolean>;
};

export type ReadItem = {
  words: string;
  name?: string;
  sku?: string;
  amount?: number;
  missing: string[];
  learnedTerm?: string;
  // What the customer calls an item that is not in the catalog.
  notSold?: string;
};

export const COMPLAINT = /cacat|retur|rusak|robek|komplain|salah kirim/i;
const DOUBT =
  /\b(kayaknya|kayanya|kyknya|sepertinya|mungkin|pikir-pikir|(mikir|pikir|tanya|cek|lihat) dulu|bel[uo]m (pasti|tau|tahu))\b|\bnanti\s+((aku|saya|gue|gw)\s+)?(di)?(kabar|info)/i;
const YES = /\b(jadi|iya|ya|oke|ok|boleh|lanjut|deal|gas|kirim|siap|mau)\b/i;
const NO = /\b(belum|blm|jangan|tidak|gak|ga|nggak|ngga|enggak)\b/i;
const DECLINES = /^\W*(kak\W+)?(nanti|belum|blm|jangan|tidak|gak|ga|nggak|ngga|enggak)\b/i;
const SMALL_TALK = /^(makasih|terima ?kasih|oke|ok|sip|siap)\b[^\d]*$/i;
const ORDER_STATUS = /(sudah|udah|kapan).*(dikirim|sampai|jalan)|status pesanan/i;
const PATTERN = /\b(melati|mawar|laut|senja|awan)\b/i;
const AMBIGUOUS = /\bbunga\b/i;

// shortcut: only these kinds of goods are recognised as not sold, until the real agent reads the chat.
const OTHER_GOODS =
  /\b(gorden|gordyn|hordeng|karpet|handuk|selimut|guling|kasur|keset|taplak)\b[^\d,.?!]*/i;
const CATALOG_TYPES = /\b(sprei|seprai|bedcover|sarung bantal)\b[^\d,.?!]*/i;
const NOT_A_NAME =
  /^(king|queen|ada|ready|stok|harga|berapa|masih|ya|yang|yg|nya|kak|ka|aja|saja|dong|deh|lagi|juga|tadi|kemarin|jadi|ganti|ubah|diubah|tambah|ditambah|kurang|kurangi|dikurangi|batal|batalin|mau|minta|pesan|kirim|buah|pcs|ukuran|ukurannya|jumlah|jumlahnya|untuk|buat|gak|ga|nggak|tidak)$/i;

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

export function readUnsoldItem(text: string): ReadItem | null {
  const other = text.match(OTHER_GOODS)?.[0];
  const words = (other ?? text.match(CATALOG_TYPES)?.[0] ?? "").trim().split(/\s+/);
  const end = words.findIndex((word) => NOT_A_NAME.test(word));
  const name = words.slice(0, end < 0 ? undefined : end).join(" ");
  if (!name) return null;
  if (!other) {
    // "Sprei" or "sprei biru" is unclear, not unsold.
    const details = name.toLowerCase().replace(/^(sarung bantal|\S+)\s*/, "").split(/\s+/);
    const known = getSkus().flatMap((sku) => getItem(sku).name.toLowerCase().split(" "));
    if (details.some((word) => !word || known.includes(word))) return null;
  }
  return { words: text.trim(), missing: [], notSold: name };
}

// Also returns items that are not in the catalog, so they are never left out silently.
export function readRequestedItems(text: string, terms: ShopTerm[]) {
  return splitItems(text)
    .map((part) => readItem(part, terms) ?? readUnsoldItem(part))
    .filter((item) => item !== null);
}

function isComplete(item: ReadItem): item is ReadItem & { sku: string; amount: number } {
  return item.sku !== undefined && item.amount !== undefined;
}

export function forgetPendingItems(customerId: string) {
  delete (store.mockPendingItems ??= {})[customerId];
  delete store.mockDoubts?.[customerId];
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
  forgetPendingItems(customerId);
  (store.mockPendingItems ??= {})[customerId] = items;
  const unclear = items.filter((item) => !isComplete(item));
  setQuestion(customerId, {
    unclear: unclear.flatMap((item) => {
      if (item.notSold) return [`“${item.notSold}” tidak ada di katalog.`];
      if (!item.name) return [`“${item.words}” bisa berarti lebih dari satu barang.`];
      const invalid = readInvalidAmount(item.words);
      const missing = item.missing.filter((detail) => !invalid || detail !== "Jumlah");
      return [
        ...(invalid ? [`${item.name}: jumlah ${invalid} tidak bisa dipakai.`] : []),
        ...(missing.length
          ? [`${item.name}: ${missing.join(" dan ").toLowerCase()} belum disebut.`]
          : []),
      ];
    }),
    question: unclear
      .map((item) => {
        if (item.notSold) {
          return `Maaf Kak, kami tidak menjual ${item.notSold}. Ada barang lain yang dibutuhkan?`;
        }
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

export function isDoubtful(text: string) {
  return DOUBT.test(text);
}

// Nothing is drafted until the customer confirms (F01 rule 6).
export function askWhetherToOrder(customerId: string) {
  const items = getOpenItems(customerId, "").filter((item) => !item.notSold);
  if (!items.length) return;
  setQuestion(customerId, null);
  (store.mockPendingItems ??= {})[customerId] = items;
  (store.mockDoubts ??= {})[customerId] = true;
}

export function getDoubtfulItems(customerId: string) {
  return store.mockDoubts?.[customerId] ? getPendingItems(customerId) : undefined;
}

// Uses what the customer or sales adds, as if the order was certain.
function continueDoubtfulOrder(customerId: string, items: ReadItem[], text: string) {
  if (!items.every(isComplete)) return readAnswer(customerId, items, text);
  draftOrder(customerId, items);
  readFollowUp(customerId, text, undefined);
}

export function redoDoubtWithNote(customerId: string, note: string) {
  const items = getDoubtfulItems(customerId);
  if (!items) return false;
  continueDoubtfulOrder(customerId, items, note);
  askWhetherToOrder(customerId);
  return true;
}

// What the open request already holds, before a promotion answer is added to it.
export function getOpenItems(customerId: string, lastText: string): ReadItem[] {
  const lines = getOrderLines(customerId);
  if (!lines.length) {
    return getPendingItems(customerId) ?? readItems(lastText, listShopTerms(customerId));
  }
  return lines.map((line) => ({
    words: line.customerWords ?? "",
    name: getItem(line.sku).name,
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

// Takes the named items out of the draft. False when the customer means the whole draft.
export function removeNamedItems(customerId: string, text: string) {
  const lines = getOpenItems(customerId, "").map((item) => ({ ...item, itemName: item.name ?? "", sku: item.sku ?? "" }));
  const remaining = readRemainingLines(text, lines, listShopTerms(customerId));
  if (!remaining?.length || !hasOrderDraft(customerId)) return false;
  draftOrAsk(customerId, remaining);
  return true;
}

// Used when the customer decides not to order and nothing was drafted.
export function thankForInterest(customerId: string) {
  setTopic(customerId, {
    type: "ready",
    card: {
      title: "Batal memesan",
      facts: [],
      missing: null,
      answer: "Baik Kak, tidak apa-apa. Kabari saja kalau mau pesan lagi.",
      replyNeeded: false,
    },
  });
}

export function readNewRequest(
  customerId: string,
  text: string,
  latestOrder: PastOrder | undefined,
): RequestLabel {
  forgetPendingItems(customerId);
  // An order that was already handled must not come back as a draft.
  setQuestion(customerId, null);
  if (COMPLAINT.test(text)) return "MANUAL";
  if (SMALL_TALK.test(text.trim())) {
    setTopic(customerId, { type: "small-talk" });
    return "QUESTION";
  }
  if (ORDER_STATUS.test(text)) {
    answerOrderStatus(customerId, latestOrder);
    return "QUESTION";
  }

  const items = readRequestedItems(text, listShopTerms(customerId));
  const amount = readAmount(text);
  const previousSku = getTopicSku(customerId);
  if (!items.length && amount && previousSku) {
    draftOrder(customerId, [{ words: text, sku: previousSku, amount, missing: [] }]);
    clearTopic(customerId);
    return "ORDER";
  }
  const asksPrice = /\bharga|\bberapa\b/i.test(text);
  const asksStock = /\b(ada|ready|stok|masih)\b/i.test(text);
  const notSold = items[0]?.notSold;
  if (!amount && notSold && (asksPrice || asksStock)) {
    setTopic(customerId, {
      type: "ready",
      card: {
        title: asksPrice ? "Tanya harga" : "Tanya stok",
        facts: [{ label: "Barang", value: `“${notSold}” tidak ada di katalog`, source: "dari sistem" }],
        missing: null,
        answer: `Maaf Kak, kami tidak menjual ${notSold}. Ada barang lain yang dibutuhkan?`,
        replyNeeded: true,
      },
    });
    return "QUESTION";
  }
  if (!amount && !readInvalidAmount(text) && (asksPrice || asksStock || !items.length)) {
    const sku = items[0] && (items[0].sku ?? findItem(items[0].name ?? items[0].words));
    setTopic(
      customerId,
      sku ? { type: asksPrice ? "price" : "stock", sku } : { type: "unknown" },
    );
    return "QUESTION";
  }

  if (items.length) draftOrAsk(customerId, items);
  return "ORDER";
}

// Reads each unclear item again together with the customer's answer.
function readAnswer(customerId: string, pending: ReadItem[], answer: string) {
  let termToRemember: { term: string; productName: string } | undefined;
  const terms = listShopTerms(customerId);
  const items = pending.map((item) => {
    if (isComplete(item) || item.notSold) return item;
    const known = readInvalidAmount(item.words) ? item.name : item.words;
    const completed = readItem(`${known} ${answer}`, terms);
    if (!completed) return item;
    // The answer replaces a quantity that could not be used.
    const words = readInvalidAmount(item.words) ? answer : item.words;
    if (!item.name && completed.name) {
      const term = termFrom(item.words);
      const productName = completed.name.replace(/ (King|Queen)$/, "");
      if (term) termToRemember = { term, productName };
    }
    return { ...completed, words };
  });
  if (items.every(isComplete)) draftOrder(customerId, items, termToRemember);
  else askAbout(customerId, items);
}

// Adds a new message to a request that is still open.
export function readFollowUp(
  customerId: string,
  text: string,
  latestOrder: PastOrder | undefined,
): RequestLabel {
  const doubtful = getDoubtfulItems(customerId);
  if (doubtful) {
    if (DECLINES.test(text) && !readAmount(text) && !isDoubtful(text)) {
      forgetPendingItems(customerId);
      thankForInterest(customerId);
      return "QUESTION";
    }
    continueDoubtfulOrder(customerId, doubtful, text);
    const confirmed =
      (YES.test(text) || readAmount(text)) && !NO.test(text) && !/\?|\bberapa\b/i.test(text);
    if (!confirmed) askWhetherToOrder(customerId);
    return "ORDER";
  }
  const items = readRequestedItems(text, listShopTerms(customerId));
  const pending = getPendingItems(customerId);
  if (pending) {
    // The customer was already told that these items are not sold.
    const sold = pending.filter((item) => !item.notSold);
    if (!sold.length) return readNewRequest(customerId, text, latestOrder);
    const added = items.filter((item) => item.notSold || sold.every(isComplete));
    readAnswer(customerId, mergeItems(sold, added), text);
  } else if (getQuestionCard(customerId)) {
    if (items.length) draftOrAsk(customerId, items);
    else redoQuestionWithNote(customerId, text);
  } else if (readInvalidAmount(text)) {
    askAmountAgain(customerId, text, items[0]?.sku);
  } else if (items.length && items.every((item) => isComplete(item) || item.notSold)) {
    draftOrAsk(customerId, mergeItems(getOpenItems(customerId, ""), items));
  } else {
    redraftWithNote(customerId, text);
  }
  return "ORDER";
}

function mergeItems(before: ReadItem[], added: ReadItem[]) {
  const replaced = before.filter((item) => !added.some(({ sku }) => sku && sku === item.sku));
  return [...replaced, ...added];
}

function askAmountAgain(customerId: string, text: string, sku?: string) {
  const items = getOpenItems(customerId, "");
  const target = items.find((item) => item.sku === sku) ?? items[0];
  askAbout(
    customerId,
    items.map((item) =>
      item === target
        ? { ...item, words: text, amount: undefined, missing: ["Jumlah"] }
        : item,
    ),
  );
}
