import { randomUUID } from "node:crypto";
import { getItem, getSkus } from "@/lib/mock-data/stock";
import type { LearnedTerm } from "@/lib/types";

// What each shop calls a product. The backend replaces this file.

export type ShopTerm = Pick<LearnedTerm, "term" | "productName">;

type StoredTerm = ShopTerm & Pick<LearnedTerm, "id" | "customerId" | "source" | "savedAt">;

const DAY_MS = 24 * 60 * 60 * 1000;
const FILLER =
  /\b(kak|ka|mau|pesan|order|minta|tolong|kirim|lagi|dong|ya|yang|yg|buah|pcs|king|queen|180|160|x|200|sprei|bedcover|\d+)\b/g;
const TYPES = ["sprei", "bedcover", "sarung"];

const store = globalThis as typeof globalThis & { mockTerms?: StoredTerm[] };

function seed(): StoredTerm[] {
  const savedAt = (daysAgo: number) => new Date(Date.now() - daysAgo * DAY_MS).toISOString();
  return [
    { id: "T-1", customerId: "kamboja", term: "mawar", productName: "Sprei Mawar Biru", source: "LEARNED", savedAt: savedAt(28) },
    { id: "T-2", customerId: "kenanga", term: "bc senja", productName: "Bedcover Senja", source: "MANUAL", savedAt: savedAt(21) },
    { id: "T-3", customerId: "cendana", term: "motif ombak", productName: "Sprei Laut Biru", source: "LEARNED", savedAt: savedAt(12) },
  ];
}

export function getTerms() {
  return (store.mockTerms ??= seed());
}

export function normalizeTerm(text: string) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

// Leaves only the name that the shop uses. Null when nothing useful is left.
export function termFrom(words: string) {
  const term = normalizeTerm(words.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(FILLER, " "));
  return term.length >= 2 ? term : null;
}

function skusOf(productName: string) {
  const name = productName.toLowerCase();
  return getSkus().filter((sku) => getItem(sku).productName.toLowerCase() === name);
}

export function isInStock(productName: string) {
  return skusOf(productName).length > 0;
}

function pad(text: string) {
  return ` ${normalizeTerm(text.replace(/[^\p{L}\p{N}\s]/gu, " "))} `;
}

// The longest known term in the words, with the words around it.
// Terms for products that are not in stock are skipped.
export function findTerm(words: string, terms: ShopTerm[]) {
  const text = pad(words);
  for (const known of terms.toSorted((a, b) => b.term.length - a.term.length)) {
    const term = pad(known.term);
    const rest = text.replace(term, " ");
    // "bedcover bunga biru" is not the sprei that the shop calls "bunga biru".
    const otherType = TYPES.some(
      (type) => rest.includes(` ${type} `) && !known.productName.toLowerCase().startsWith(type),
    );
    const skus = skusOf(known.productName);
    if (text.includes(term) && !otherType && skus.length) {
      return { term: known.term, rest, skus, productName: getItem(skus[0]).productName };
    }
  }
  return null;
}

export function listShopTerms(customerId: string): ShopTerm[] {
  return getTerms().filter((term) => term.customerId === customerId);
}

// A shop has one meaning for a term, so the new meaning replaces the old one.
export function saveTerm(
  customerId: string,
  { term, productName }: ShopTerm,
  source: LearnedTerm["source"],
  id?: string,
) {
  const normalized = normalizeTerm(term);
  const terms = getTerms();
  const before = terms.find((other) => other.id === id);
  const kept = terms.filter(
    (other) =>
      other !== before && !(other.customerId === customerId && other.term === normalized),
  );
  store.mockTerms = [
    {
      id: before?.id ?? randomUUID(),
      customerId,
      term: normalized,
      productName,
      source: before?.source ?? source,
      savedAt: new Date().toISOString(),
    },
    ...kept,
  ];
}

export function removeTerm(id: string) {
  store.mockTerms = getTerms().filter((term) => term.id !== id);
}
