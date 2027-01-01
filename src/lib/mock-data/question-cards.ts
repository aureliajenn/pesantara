import { setOrderDraft } from "@/lib/mock-data/order-cards";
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

const store = globalThis as typeof globalThis & {
  mockQuestions?: Record<string, QuestionCard | null>;
};

export function getQuestionCard(customerId: string): QuestionCard | null {
  const changed = store.mockQuestions?.[customerId];
  return changed === undefined ? (QUESTIONS[customerId] ?? null) : changed;
}

const SKU_BY_ANSWER: Record<string, Record<string, string>> = {
  melati: { king: "SPR-MLB-180", queen: "SPR-MLB-160" },
  mawar: { king: "SPR-MWB-180", queen: "SPR-MWB-160" },
};

// Imitates the agent: the note can name the product, the size, or both.
export function redoQuestionWithNote(customerId: string, note: string) {
  const wanted = note.toLowerCase().replace(/\b(bukan|jangan)\s+(yang\s+)?\S+/g, "");
  const product = wanted.match(/\b(melati|mawar)\b/)?.[0];
  const size = wanted.match(/\b(king|queen)\b/)?.[0];
  if (!product) return;

  const questions = (store.mockQuestions ??= {});
  if (size) {
    questions[customerId] = null;
    setOrderDraft(customerId, {
      lines: [
        {
          id: "1",
          sku: SKU_BY_ANSWER[product][size],
          requested: 5,
          customerWords: "sprei bunga biru 5",
        },
      ],
    });
    return;
  }
  const name = product === "melati" ? "Melati Biru" : "Mawar Biru";
  questions[customerId] = {
    unclear: ["Ukuran belum disebut."],
    question: `Untuk Sprei ${name}, ukurannya King 180x200 atau Queen 160x200?`,
  };
}
