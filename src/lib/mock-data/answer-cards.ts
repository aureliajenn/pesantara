import { formatRupiah } from "@/lib/format";
import { findItem, getItem } from "@/lib/mock-data/order-cards";
import type { AnswerCard } from "@/lib/types";

type Topic =
  | { type: "stock" | "price"; sku: string }
  | { type: "small-talk" }
  | { type: "unknown" };

const TOPICS: Record<string, Topic> = {
  cempaka: { type: "stock", sku: "SPR-MLB-180" },
  anyelir: { type: "small-talk" },
};

const SYSTEM = "dari sistem";

const store = globalThis as typeof globalThis & { mockTopics?: Record<string, Topic> };

export function buildAnswerCard(shop: { id: string; name: string; discount: number }): AnswerCard {
  const topic = store.mockTopics?.[shop.id] ?? TOPICS[shop.id] ?? { type: "unknown" };

  if (topic.type === "small-talk") {
    return {
      title: "Basa-basi",
      facts: [],
      missing: null,
      answer: "Sama-sama Kak.",
      replyNeeded: false,
    };
  }
  if (topic.type === "unknown") {
    return {
      title: "Info umum",
      facts: [],
      missing: "Jawaban untuk pertanyaan ini tidak ada di sistem.",
      answer: null,
      replyNeeded: true,
    };
  }

  const { name, price, freeStock } = getItem(topic.sku);
  if (topic.type === "stock") {
    return {
      title: "Tanya stok",
      facts: [
        { label: "Barang", value: `${name} (${topic.sku})`, source: SYSTEM },
        { label: "Stok bebas", value: `${freeStock} buah`, source: SYSTEM },
      ],
      missing: null,
      answer:
        freeStock > 0
          ? `Ada Kak. ${name} tersedia saat ini ${freeStock} buah. Mau pesan berapa?`
          : `Maaf Kak. ${name} saat ini sedang kosong. Ada barang lain yang dibutuhkan?`,
      replyNeeded: true,
    };
  }

  const shopPrice = price - Math.round((price * shop.discount) / 100);
  return {
    title: "Tanya harga",
    facts: [
      { label: "Barang", value: `${name} (${topic.sku})`, source: SYSTEM },
      { label: "Harga", value: `${formatRupiah(price)} per buah`, source: SYSTEM },
      { label: "Potongan toko", value: `${shop.discount}%`, source: SYSTEM },
      {
        label: "Setelah potongan",
        value: `${formatRupiah(shopPrice)} per buah`,
        source: "dihitung sistem",
      },
    ],
    missing: null,
    answer: `Baik Kak. ${name} harganya ${formatRupiah(price)} per buah. Dengan potongan ${shop.name} ${shop.discount}% jadi ${formatRupiah(shopPrice)}. Mau pesan berapa?`,
    replyNeeded: true,
  };
}

// Imitates the agent: reads an item and the word "harga" from the note.
export function redoAnswerWithNote(customerId: string, note: string) {
  const current = store.mockTopics?.[customerId] ?? TOPICS[customerId];
  const currentSku = current && "sku" in current ? current.sku : undefined;
  const sku = findItem(note, currentSku) ?? currentSku;
  if (!sku) return;
  const type = /\bharga/i.test(note) ? "price" : "stock";
  (store.mockTopics ??= {})[customerId] = { type, sku };
}
