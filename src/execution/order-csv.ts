import type { OrderListItem } from "@/pricing/order-list";

const HEADERS = [
  "Nomor pesanan",
  "Tanggal",
  "Jam",
  "Toko",
  "Asal chat",
  "Status",
  "Kode barang",
  "Barang",
  "Jumlah",
  "Harga satuan",
  "Diskon tawaran",
  "Jumlah harga",
  "Potongan toko (%)",
  "Catatan",
];

const STATUS = {
  PREPARING: "Disiapkan",
  SHIPPED: "Dikirim",
  RECEIVED: "Diterima",
  CANCELLED: "Dibatalkan",
};

const date = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const clock = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
});

function cell(value: string | number) {
  const text = String(value);
  // Excel menjalankan teks yang dimulai seperti rumus.
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[";\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

// Satu baris untuk setiap barang. Excel berbahasa Indonesia memisahkan kolom dengan ";".
// Tanda di awal berkas membuat Excel membaca huruf khusus dengan benar.
export function ordersToCsv(orders: OrderListItem[]) {
  const rows = orders.flatMap((order) =>
    order.lines.map((line) => [
      order.orderNumber,
      date.format(order.createdAt),
      clock.format(order.createdAt),
      order.customerName,
      order.channel === "WHATSAPP" ? "WhatsApp" : "Web agen",
      STATUS[order.deliveryStatus],
      line.sku,
      line.itemName,
      line.quantity,
      line.unitPrice,
      line.offerDiscount,
      line.lineTotal,
      order.discountPercent,
      order.note ?? "",
    ]),
  );
  return `\uFEFF${[HEADERS, ...rows].map((row) => row.map(cell).join(";")).join("\r\n")}`;
}
