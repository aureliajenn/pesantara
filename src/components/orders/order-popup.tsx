import type { ReactNode } from "react";
import { AmountRow } from "@/components/chat/amount-row";
import { ProcessSteps } from "@/components/chat/process-steps";
import { CHANNEL } from "@/components/chat/request-labels";
import { OrderStatusPill } from "@/components/orders/order-status-badge";
import { Modal } from "@/components/ui/modal";
import { formatClock, formatRupiah, formatShortDate } from "@/lib/format";
import type { Order, ReplyStatus } from "@/lib/types";

const REPLY: Record<ReplyStatus, string> = {
  SENT: "Terkirim",
  PENDING: "Belum dikirim",
  SKIPPED: "Tidak dikirim",
};

type OrderPopupProps = {
  order: Order;
  onClose: () => void;
  footer: ReactNode;
  children: ReactNode;
};

// The same pop-up for reading, changing and cancelling an order. "children" is the part that differs.
export function OrderPopup({ order, onClose, footer, children }: OrderPopupProps) {
  const facts = [
    {
      label: "Waktu",
      value: `${formatShortDate(order.orderedAt)}, ${formatClock(order.orderedAt)}`,
    },
    { label: "Asal chat", value: CHANNEL[order.channel] },
    { label: "Balasan", value: REPLY[order.replyStatus] },
  ];

  return (
    <Modal
      open
      onClose={onClose}
      title={`Pesanan ${order.orderNumber}`}
      description={order.customerName}
      aside={<OrderStatusPill status={order.shippingStatus} />}
      footer={footer}
    >
      <div className="grid grid-cols-1 gap-5">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-3">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-small text-muted">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="grid grid-cols-1 gap-3">
          <ul className="grid grid-cols-1 gap-3">
            {order.lines.map((line) => (
              <li
                key={line.sku}
                className="flex items-baseline justify-between gap-4 border-t border-border pt-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{line.itemName}</p>
                  <p className="text-small text-muted">
                    {line.quantity} × {formatRupiah(line.unitPrice)}
                    {line.offerPercent > 0 && `, termasuk diskon tawaran ${line.offerPercent}%`}
                  </p>
                </div>
                <span className="shrink-0 font-semibold">{formatRupiah(line.amount)}</span>
              </li>
            ))}
          </ul>
          <dl className="grid gap-2 border-t border-border pt-3">
            <AmountRow label="Subtotal" amount={order.subtotal} />
            <AmountRow
              label={`Potongan ${order.customerName} ${order.discountPercent}%`}
              amount={-order.discountAmount}
            />
            <AmountRow label="Total" amount={order.total} className="text-heading font-bold" />
          </dl>
        </div>
        {children}
        <details>
          <summary className="flex min-h-11 w-fit cursor-pointer items-center font-medium text-link focus-visible:outline-2 focus-visible:outline-primary lg:min-h-8">
            Proses di sistem
          </summary>
          <div className="pt-3">
            <ProcessSteps steps={order.steps} />
          </div>
        </details>
      </div>
    </Modal>
  );
}

export function OrderSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid gap-3 rounded-2xl border border-border p-4">
      <h3 className="text-small font-semibold text-muted">{title}</h3>
      {children}
    </section>
  );
}
