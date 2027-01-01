import type { ShopTerm } from "@/lib/mock-data/learned-terms";
import { readAmount, readInvalidAmount } from "@/lib/mock-data/read-amount";
import { COMPLAINT, readItem, readUnsoldItem, splitItems } from "@/lib/mock-data/read-chat";
import { SHIPPING_LABEL } from "@/lib/order-status";
import type { Order, OrderChangeLine } from "@/lib/types";

// Imitates the agent that reads requests to change or cancel. The backend replaces this file.

export type OrderRequest =
  | { type: "CANCEL"; orderNumber: string }
  | { type: "CHANGE"; orderNumber: string; lines: OrderChangeLine[] };

export type ChangeReading =
  | OrderRequest
  // The customer no longer wants what is still a draft or a question.
  | { type: "WITHDRAW" }
  | { type: "MANUAL"; reason: string };

type NamedLine = { sku: string; itemName: string };

const CANCEL =
  /\b(batal|batalin|batalkan|dibatalkan|dibatalin|cancel|gajadi|(ga|gak|nggak|ngga|enggak|tidak|ndak) jadi)\b/i;
const KEEP =
  /\b(jangan|(ga|gak|nggak|ngga|enggak|tidak|ndak) (jadi|usah))\s+(batal|dibatal|cancel)/i;
const CHANGE = /\b(jadi|ganti|ubah|diubah|tambah|ditambah|kurang|kurangi|dikurangi)\b/gi;
const ORDER_NUMBER = /\b(so|inv)[-\s]?(\d+)\b/i;
const EARLIER = /\b(kemar[ie]n|(so|inv)[-\s]?\d+)\b/i;
const ORDER = /\b(kemar[ie]n|(so|inv)[-\s]?\d+|tadi|pesanan\w*|orderan\w*)\b/i;
const TYPE = /\b(sprei|bedcover|sarung)/i;

export function refersToOrder(text: string) {
  return ORDER.test(text);
}

export function keepsOrder(text: string) {
  return KEEP.test(text);
}

// Null when the text names no item.
function findNamedLines<T extends NamedLine>(text: string, lines: T[], terms: ShopTerm[]): T[] | null {
  const item = readItem(text, terms);
  if (item) {
    return lines.filter((line) =>
      item.sku ? line.sku === item.sku : item.name && line.itemName.startsWith(item.name),
    );
  }
  if (readUnsoldItem(text)) return [];
  const type = text.match(TYPE)?.[0].toLowerCase();
  return type ? lines.filter((line) => line.itemName.toLowerCase().startsWith(type)) : null;
}

// Null when it is not clear which item or quantity is meant.
export function readLineChanges(
  text: string,
  lines: (NamedLine & OrderChangeLine)[],
  terms: ShopTerm[] = [],
): OrderChangeLine[] | null {
  const changed = lines.map(({ sku, quantity }) => ({ sku, quantity }));
  let verb = "jadi";
  let found = false;
  for (const part of splitItems(text)) {
    const lastVerb = [...part.matchAll(CHANGE)].at(-1);
    verb = lastVerb?.[0].toLowerCase() ?? verb;
    const amount = readAmount(part.slice(lastVerb?.index ?? 0)) ?? readAmount(part);
    const named = findNamedLines(part, lines, terms);
    if (!amount) {
      if (named || readInvalidAmount(part)) return null;
      continue;
    }
    const matches = named ?? lines;
    const added = verb.includes("tambah") && !matches.length ? readItem(part, terms)?.sku : undefined;
    if (added) changed.push({ sku: added, quantity: amount });
    else if (matches.length !== 1) return null;
    else {
      const line = changed.find(({ sku }) => sku === matches[0].sku)!;
      if (verb.includes("tambah")) line.quantity += amount;
      else if (verb.includes("kurang")) line.quantity -= amount;
      else line.quantity = amount;
    }
    found = true;
  }
  return found ? changed.filter(({ quantity }) => quantity > 0) : null;
}

// The lines left after the customer cancels only some items. Null when the whole order is meant,
// empty when the items are not in the order.
export function readRemainingLines<T extends NamedLine>(text: string, lines: T[], terms: ShopTerm[] = []) {
  const named = splitItems(text.replace(EARLIER, " ")).map((part) => findNamedLines(part, lines, terms));
  if (named.every((matches) => matches === null)) return null;
  if (named.some((matches) => matches?.length === 0)) return [];
  const removed = named.flatMap((matches) => matches ?? []);
  const remaining = lines.filter((line) => !removed.includes(line));
  return remaining.length ? remaining : null;
}

export function readChangeRequest(
  text: string,
  // Newest first.
  orders: Order[],
  // Whether a request is open, and whether it may become an order.
  open: "DRAFT" | "OTHER" | null,
  terms: ShopTerm[] = [],
): ChangeReading | null {
  if (COMPLAINT.test(text) || keepsOrder(text)) return null;
  const cancels = CANCEL.test(text);
  const changes = ORDER.test(text) && text.search(CHANGE) >= 0 && /\d/.test(text.replace(ORDER_NUMBER, ""));
  if (!cancels && !changes) return null;
  if (open === "DRAFT" && !EARLIER.test(text)) return cancels ? { type: "WITHDRAW" } : null;

  const verb = cancels ? "membatalkan" : "mengubah";
  const number = text.match(ORDER_NUMBER);
  const order = orders.find(({ orderNumber, shippingStatus }) => {
    if (!number) return shippingStatus !== "CANCELLED";
    const [prefix, digits] = orderNumber.split("-");
    return prefix === number[1].toUpperCase() && Number(digits) === Number(number[2]);
  });
  if (!order && number) {
    return {
      type: "MANUAL",
      reason: `Pelanggan ingin ${verb} ${number[0].toUpperCase()}, tetapi nomor itu tidak ada di pesanan toko ini.`,
    };
  }
  // "Gak jadi" after a question is not about an order from weeks ago.
  const unrelated = !ORDER.test(text) && (open || order?.shippingStatus === "RECEIVED");
  if (!order || unrelated) return cancels ? { type: "WITHDRAW" } : null;

  const { orderNumber, lines, shippingStatus } = order;
  if (shippingStatus !== "PREPARING") {
    return {
      type: "MANUAL",
      reason: `Pelanggan ingin ${verb} ${orderNumber}, tetapi pesanannya sudah ${SHIPPING_LABEL[shippingStatus].toLowerCase()}. Keputusannya harus dari sales.`,
    };
  }
  if (open === "DRAFT") {
    return {
      type: "MANUAL",
      reason: `Pelanggan ingin ${verb} ${orderNumber}, tetapi pesanan barunya juga belum selesai. Urus ${orderNumber} di menu Pesanan, lalu ubah jenis chat ke Pesanan untuk kembali ke drafnya.`,
    };
  }
  const changed = cancels
    ? readRemainingLines(text, lines, terms)
    : readLineChanges(text, lines, terms);
  if (cancels && !changed) return { type: "CANCEL", orderNumber };
  if (!changed || (cancels && !changed.length)) {
    return {
      type: "MANUAL",
      reason: `Pelanggan ingin ${verb} ${orderNumber}, tetapi barang yang dimaksud belum jelas.`,
    };
  }
  return changed.length
    ? {
        type: "CHANGE",
        orderNumber,
        lines: changed.map(({ sku, quantity }) => ({ sku, quantity })),
      }
    : { type: "CANCEL", orderNumber };
}
