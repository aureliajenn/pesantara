// Teks yang angkanya diisi kode, bukan LLM.

const DAY_MS = 24 * 60 * 60 * 1000;
const TIME_ZONE = "Asia/Jakarta";
const wholeNumber = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const dayAndMonth = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "long",
});

export function formatRupiah(amount: number) {
  return `${amount < 0 ? "−" : ""}Rp${wholeNumber.format(Math.abs(amount))}`;
}

export function formatDayAndMonth(date: Date) {
  return dayAndMonth.format(date);
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY_MS);
}

export function daysSince(date: Date, now = new Date()) {
  return Math.floor((now.getTime() - date.getTime()) / DAY_MS);
}

export function fullItemName(productName: string, variantName: string) {
  return variantName ? `${productName} ${variantName}` : productName;
}

type PromotedItem = { itemName: string; discountPercent: number };

// Sama persis dengan pesan yang diterima toko, jadi dipakai juga untuk pratinjau.
export function promotionMessage(shopName: string, items: PromotedItem[], validUntil: Date) {
  const until = formatDayAndMonth(validUntil);
  const describe = ({ itemName, discountPercent }: PromotedItem, separator: string) =>
    discountPercent ? `${itemName}${separator}diskon ${discountPercent}%` : itemName;
  if (items.length === 1) {
    return `Halo ${shopName}, ada penawaran khusus ${describe(items[0], " ")} sampai ${until}. Mau dikirim sekalian?`;
  }
  return [
    `Halo ${shopName}, ada penawaran khusus sampai ${until}.`,
    ...items.map((item) => `• ${describe(item, ", ")}`),
    "Mau dikirim sekalian?",
  ].join("\n");
}
