import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { formatChatTime, formatRupiah } from "@/lib/format";
import type { Order } from "@/lib/types";

export function RecentOrders({ orders }: { orders: Order[] }) {
  return (
    <Card
      title="Pesanan terbaru"
      flush
      action={
        <ButtonLink href="/pesanan" variant="ghost" aria-label="Lihat semua pesanan">
          Lihat semua
        </ButtonLink>
      }
    >
      {orders.length ? (
        <ul className="grid grid-cols-1 gap-0.5 p-2 pt-0">
          {orders.map((order) => (
            <li key={order.orderNumber}>
              <Link
                href={`/pesanan?nomor=${order.orderNumber}`}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 rounded-xl px-3 py-2.5 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <span className="truncate font-medium">{order.customerName}</span>
                <span className="text-right font-semibold">{formatRupiah(order.total)}</span>
                <span className="text-small text-muted">
                  {order.orderNumber}, {formatChatTime(order.orderedAt)}
                </span>
                <span className="flex justify-end text-small">
                  <OrderStatusBadge status={order.shippingStatus} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 pb-4 text-muted lg:px-5">
          Pesanan muncul di sini setelah disetujui di Chat.
        </p>
      )}
    </Card>
  );
}
