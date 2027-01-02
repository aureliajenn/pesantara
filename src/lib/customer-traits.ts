import { formatDate, formatRupiah } from "@/lib/format";
import type { CustomerTrait, Order } from "@/lib/types";

const DAY_MS = 24 * 60 * 60 * 1000;

// Counts in how many orders each value appears and returns the most common one.
function mostCommon(orders: Order[], read: (itemName: string) => string) {
  const counts = new Map<string, number>();
  for (const order of orders) {
    for (const value of new Set(order.lines.map((line) => read(line.itemName)))) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }
  return [...counts].sort(([, a], [, b]) => b - a)[0];
}

function repeatedTrait(
  label: string,
  orders: Order[],
  read: (itemName: string) => string,
): CustomerTrait {
  const [value, count] = mostCommon(orders, read);
  if (count < 2) return { label, value: "Belum ada yang berulang", detail: `Terakhir ${value}` };
  return { label, value, detail: `Ada di ${count} dari ${orders.length} pesanan` };
}

const size = (itemName: string) => itemName.split(" ").at(-1) ?? itemName;
const product = (itemName: string) => itemName.split(" ").slice(0, -1).join(" ");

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

  return [
    repeatedTrait("Produk yang sering dibeli", orders, product),
    repeatedTrait("Ukuran yang sering dipesan", orders, size),
    {
      label: "Jarak antarpesanan",
      value: orders.length > 1 ? `Rata-rata ${gapDays} hari` : "Baru satu pesanan",
      detail: `${orders.length} pesanan sejak ${formatDate(orders[orders.length - 1].orderedAt)}`,
    },
    {
      label: "Rata-rata nilai pesanan",
      value: formatRupiah(average),
      detail: "Setelah semua diskon",
    },
  ];
}
