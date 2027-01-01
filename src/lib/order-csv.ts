import { SHIPPING_LABEL } from "@/lib/order-status";
import { formatDate, formatClock } from "@/lib/format";
import type { Order } from "@/lib/types";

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

function cell(value: string | number) {
  const text = String(value);
  // Spreadsheets run text that starts like a formula.
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[";\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

// One row per order line. Excel with Indonesian settings splits columns on ";".
export function ordersToCsv(orders: Order[]) {
  const rows = orders.flatMap((order) =>
    order.lines.map((line) => [
      order.orderNumber,
      formatDate(order.orderedAt),
      formatClock(order.orderedAt),
      order.customerName,
      order.channel === "WHATSAPP" ? "WhatsApp" : "Web agen",
      SHIPPING_LABEL[order.shippingStatus],
      line.sku,
      line.itemName,
      line.quantity,
      line.unitPrice,
      line.offerDiscount,
      line.amount,
      order.discountPercent,
      order.note ?? "",
    ]),
  );
  return [HEADERS, ...rows].map((row) => row.map(cell).join(";")).join("\r\n");
}
