import { formatRupiah } from "@/lib/format";
import { priceItems } from "@/lib/mock-data/order-cards";
import type { ReadItem } from "@/lib/mock-data/read-chat";
import { getItem } from "@/lib/mock-data/stock";
import type { Fact, QuestionCard } from "@/lib/types";

const QUESTION = "Mau langsung dibuatkan pesanannya, Kak?";
const UNCLEAR = ["Pelanggan belum pasti mau memesan."];
const SYSTEM = "dari sistem";

// Built again each time it is shown, so stock and prices are never old.
export function buildDoubtCard(
  shop: Parameters<typeof priceItems>[0],
  items: ReadItem[],
): QuestionCard {
  const facts = items.flatMap(({ name, words, sku, amount }): Fact[] => [
    {
      label: "Barang",
      value: sku ? `${getItem(sku).name} (${sku})` : (name ?? `“${words}”`),
      source: sku ? SYSTEM : "dari chat",
    },
    ...(amount ? [{ label: "Jumlah disebut", value: `${amount} buah`, source: "dari chat" }] : []),
    ...(sku
      ? [{ label: "Stok tersedia", value: `${getItem(sku).freeStock} buah`, source: SYSTEM }]
      : []),
  ]);
  const known = items.flatMap(({ sku, amount }) => (sku && amount ? [{ sku, amount }] : []));
  const short = items.find(({ sku, amount }) => sku && getItem(sku).freeStock < (amount ?? 1));
  if (short?.sku) {
    const { name, freeStock } = getItem(short.sku);
    const stock = freeStock > 0 ? `tersedia saat ini ${freeStock} buah` : "saat ini sedang kosong";
    return {
      unclear: UNCLEAR,
      doubt: { facts },
      question: `Baik Kak. ${name} ${stock}. ${freeStock > 0 ? QUESTION : "Ada barang lain yang dibutuhkan?"}`,
    };
  }
  if (known.length < items.length) {
    return { unclear: UNCLEAR, doubt: { facts }, question: `Baik Kak. ${QUESTION}` };
  }
  const { lines, total } = priceItems(shop, known);
  const list = lines.map(({ quantity, itemName }) => `${quantity} ${itemName}`).join(" dan ");
  return {
    unclear: UNCLEAR,
    doubt: {
      facts: [
        ...facts,
        { label: "Perkiraan total", value: `${formatRupiah(total)}, setelah diskon`, source: "dihitung sistem" },
      ],
    },
    question: `Baik Kak. ${list} totalnya ${formatRupiah(total)} setelah diskon. ${QUESTION}`,
  };
}
