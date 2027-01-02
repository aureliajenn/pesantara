import { formatDayAndMonth } from "@/lib/format";

type MessageItem = { itemName: string; discountPercent: number };

function describe({ itemName, discountPercent }: MessageItem, separator: string) {
  return discountPercent ? `${itemName}${separator}diskon ${discountPercent}%` : itemName;
}

export function promotionMessage(shopName: string, items: MessageItem[], validUntil: string) {
  const until = formatDayAndMonth(validUntil);
  if (items.length === 1) {
    return `Halo ${shopName}, ada penawaran khusus ${describe(items[0], " ")} sampai ${until}. Mau dikirim sekalian?`;
  }
  return [
    `Halo ${shopName}, ada penawaran khusus sampai ${until}.`,
    ...items.map((item) => `• ${describe(item, ", ")}`),
    "Mau dikirim sekalian?",
  ].join("\n");
}
