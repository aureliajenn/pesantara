import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { formatShortDate, formatRupiah } from "@/lib/format";
import { describeLines } from "@/lib/order-lines";
import type { PastOrder } from "@/lib/types";

export function OrderHistory({ orders }: { orders: PastOrder[] }) {
  if (!orders.length) {
    return <p className="text-muted">Belum ada pesanan dari pelanggan ini.</p>;
  }

  return (
    <ul className="grid grid-cols-1 divide-y divide-border">
      {orders.map((order) => {
        return (
          <li key={order.orderNumber} className="grid gap-0.5 py-3 first:pt-0">
            <div className="flex items-baseline justify-between gap-3">
              <h3>
                <Link
                  href={`/pesanan?nomor=${order.orderNumber}`}
                  aria-label={`Lihat pesanan ${order.orderNumber}`}
                  className="inline-flex min-h-11 items-center rounded font-semibold text-link hover:underline focus-visible:outline-2 focus-visible:outline-primary lg:min-h-0"
                >
                  {order.orderNumber}
                </Link>
              </h3>
              <time dateTime={order.orderedAt} className="shrink-0 text-small text-muted">
                {formatShortDate(order.orderedAt)}
              </time>
            </div>
            <p className="text-foreground-soft">{describeLines(order.lines)}</p>
            <div className="flex items-center justify-between gap-3">
              <OrderStatusBadge status={order.shippingStatus} />
              <span className="font-semibold">{formatRupiah(order.total)}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
