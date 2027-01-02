import { findItem, hasOrderDraft, setOrderDraft } from "@/lib/mock-data/order-cards";
import { readAmount } from "@/lib/mock-data/read-amount";
import { getItem } from "@/lib/mock-data/stock";
import type { QuestionCard } from "@/lib/types";

const QUESTIONS: Record<string, QuestionCard> = {
  anggrek: {
    unclear: [
      "“Bunga biru” bisa berarti Melati Biru atau Mawar Biru.",
      "Ukuran belum disebut.",
    ],
    question:
      "Untuk sprei bunga biru, maksudnya Melati Biru atau Mawar Biru? Ukurannya King 180x200 atau Queen 160x200?",
  },
};

const UNREADABLE: QuestionCard = {
  unclear: ["Barang, ukuran, atau jumlah belum jelas."],
  question: "Boleh ditulis lagi nama barang, ukuran, dan jumlah yang dipesan?",
};

// What the customer already said about the unclear item.
const KNOWN_LINES: Record<string, { amount: number; words: string }> = {
  anggrek: { amount: 5, words: "sprei bunga biru 5" },
};

const store = globalThis as typeof globalThis & { mockQuestions?: Record<string, QuestionCard> };

export function getQuestionCard(customerId: string): QuestionCard | null {
  if (hasOrderDraft(customerId)) return null;
  return store.mockQuestions?.[customerId] ?? QUESTIONS[customerId] ?? UNREADABLE;
}

// Imitates the agent: asks again for whatever the note leaves out.
export function redoQuestionWithNote(customerId: string, note: string) {
  const sku = findItem(note);
  if (!sku) return;
  const known = KNOWN_LINES[customerId];
  const name = getItem(sku).name;
  const product = name.replace(/ (King|Queen|\d+x\d+)$/, "");
  const sizeKnown = product === name || /\b(king|queen)\b/i.test(note);
  const amount = readAmount(note) ?? known?.amount;

  if (sizeKnown && amount) {
    setOrderDraft(customerId, {
      lines: [{ id: "1", sku, requested: amount, customerWords: known?.words }],
    });
    return;
  }
  setQuestion(customerId, {
    unclear: [
      ...(sizeKnown ? [] : ["Ukuran belum disebut."]),
      ...(amount ? [] : ["Jumlah belum disebut."]),
    ],
    question: sizeKnown
      ? `Untuk ${name}, mau pesan berapa buah?`
      : `Untuk ${product}, ukurannya King 180x200 atau Queen 160x200?${amount ? "" : " Jumlahnya berapa?"}`,
  });
}

// Null means the message could not be read at all.
export function setQuestion(customerId: string, question: QuestionCard | null) {
  setOrderDraft(customerId, null);
  (store.mockQuestions ??= {})[customerId] = question ?? UNREADABLE;
}
