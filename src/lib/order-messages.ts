import { formatRupiah } from "@/lib/format";
import { describeLines } from "@/lib/order-lines";
import type { Order } from "@/lib/types";

// Shared so sales sees exactly the message that will be sent.
export function cancelledOrderMessage(orderNumber: string) {
  return `Baik Kak, pesanan ${orderNumber} kami batalkan. Kabari saja kalau mau pesan lagi.`;
}

export function changedOrderMessage({ orderNumber, lines, total }: Order) {
  return `Baik Kak, pesanan ${orderNumber} kami ubah menjadi ${describeLines(lines)}. Totalnya ${formatRupiah(total)}.`;
}
