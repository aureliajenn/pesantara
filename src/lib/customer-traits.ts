import { formatShortDate, formatRupiah } from "@/lib/format";
import type { CustomerTrait, Order } from "@/lib/types";

const DAY_MS = 24 * 60 * 60 * 1000;

const COLORS = [
  "Biru",
  "Merah",
  "Hijau",
  "Kuning",
  "Putih",
  "Hitam",
  "Abu",
  "Cokelat",
  "Pink",
  "Ungu",
];
const PRODUCT_TYPES = ["Sprei", "Bedcover", "Sarung", "Bantal", "Guling", "Selimut"];

type Count = { value: string; orders: number; quantity: number };

// Counts in how many orders each value appears and returns the most common one.
function mostCommon(orders: Order[], read: (itemName: string) => string): Count | undefined {
  const counts = new Map<string, Count>();
  for (const order of orders) {
    const seen = new Set<string>();
    for (const { itemName, quantity } of order.lines) {
      const value = read(itemName);
      if (!value) continue;
      const count = counts.get(value) ?? { value, orders: 0, quantity: 0 };
      if (!seen.has(value)) count.orders += 1;
      count.quantity += quantity;
      seen.add(value);
      counts.set(value, count);
    }
  }
  return [...counts.values()].sort((a, b) => b.orders - a.orders || b.quantity - a.quantity)[0];
}

const words = (itemName: string) => itemName.split(" ");
const size = (itemName: string) => words(itemName).at(-1) ?? itemName;
const color = (itemName: string) => words(itemName).find((word) => COLORS.includes(word)) ?? "";
const pattern = (itemName: string) =>
  words(itemName)
    .slice(0, -1)
    .filter((word) => !COLORS.includes(word) && !PRODUCT_TYPES.includes(word))
    .join(" ");

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const NO_PATTERN = "Belum ada yang berulang";

// What the past orders say about a shop. Cancelled orders do not count.
export function describeCustomer(allOrders: Order[]): CustomerTrait[] {
  const orders = allOrders
    .filter((order) => order.shippingStatus !== "CANCELLED")
    .toSorted((a, b) => b.orderedAt.localeCompare(a.orderedAt));
  if (!orders.length) return [];

  const newest = Date.parse(orders[0].orderedAt);
  const oldest = Date.parse(orders[orders.length - 1].orderedAt);
  const gapDays = Math.max(1, Math.round((newest - oldest) / DAY_MS / (orders.length - 1)));
  const average = Math.round(orders.reduce((sum, { total }) => sum + total, 0) / orders.length);

  const share = (count: Count) => `${count.orders} dari ${orders.length} pesanan`;
  const repeated = (count?: Count) => (count && count.orders > 1 ? count : undefined);
  const topItem = repeated(mostCommon(orders, (itemName) => itemName));
  const topColor = repeated(mostCommon(orders, color));
  const topPattern = repeated(mostCommon(orders, pattern));
  const topSize = repeated(mostCommon(orders, size));
  const look = [topColor?.value, topPattern && `motif ${topPattern.value}`].filter(Boolean);
  const lookShare = [
    topColor && `warna ${share(topColor)}`,
    topPattern && `motif ${share(topPattern)}`,
  ].filter(Boolean);
  const last = orders[0].lines[0]?.itemName ?? "";

  return [
    {
      label: "Produk dan varian yang paling sering dibeli",
      value: topItem?.value ?? NO_PATTERN,
      detail: topItem ? `${share(topItem)}, total ${topItem.quantity} buah` : `Terakhir ${last}`,
    },
    {
      label: "Warna dan motif yang sering dipilih",
      value: capitalize(look.join(", ")) || NO_PATTERN,
      detail: capitalize(lookShare.join(", ")) || `Terakhir ${last}`,
    },
    {
      label: "Ukuran yang sering dipesan",
      value: topSize?.value ?? NO_PATTERN,
      detail: topSize ? share(topSize) : `Terakhir ${size(last)}`,
    },
    {
      label: "Frekuensi pemesanan",
      value: orders.length > 1 ? `Rata-rata tiap ${gapDays} hari` : "Baru satu pesanan",
      detail: `${orders.length} pesanan sejak ${formatShortDate(orders[orders.length - 1].orderedAt)}`,
    },
    {
      label: "Rata-rata nilai pesanan",
      value: formatRupiah(average),
      detail: "Setelah semua diskon",
    },
  ];
}
