import { AmountRow } from "@/components/chat/amount-row";
import { SHIPPING_STATUS } from "@/components/orders/shipping-status";
import { formatRupiah } from "@/lib/format";
import type { AgentOrder } from "@/lib/types";

type AgentOrderCardProps = { order: AgentOrder; shopName: string; discountPercent: number };

export function AgentOrderCard({ order, shopName, discountPercent }: AgentOrderCardProps) {
  const title = `Pesanan ${order.orderNumber}`;
  const status = SHIPPING_STATUS[order.shippingStatus];
  const [firstLine, ...otherLines] = order.lines;

  return (
    <article
      aria-label={title}
      className="grid w-[min(88%,22.5rem)] gap-2 justify-self-start rounded-panel bg-surface px-4 py-3 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border pb-2">
        <h3 className="font-semibold">{title}</h3>
        <span className={`flex items-center gap-1.5 text-small font-medium ${status.color}`}>
          <status.Icon className="size-3.5" />
          {status.text}
        </span>
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <p>
          {firstLine.quantity} × {firstLine.itemName}
          {otherLines.length > 0 && ` + ${otherLines.length} barang`}
        </p>
        <p className="shrink-0 font-semibold">{formatRupiah(order.total)}</p>
      </div>
      <details>
        <summary className="min-h-11 w-fit cursor-pointer content-center font-medium text-link focus-visible:outline-2 focus-visible:outline-primary lg:min-h-7">
          Lihat rincian
        </summary>
        <dl className="grid gap-2 pt-2">
          {order.lines.map((line) => (
            <AmountRow
              key={line.itemName}
              label={`${line.quantity} × ${line.itemName}`}
              amount={line.amount}
            />
          ))}
          <AmountRow
            label={`Potongan ${shopName} ${discountPercent}%`}
            amount={-order.discountAmount}
            className="text-small text-muted"
          />
          <AmountRow
            label="Total"
            amount={order.total}
            className="border-t border-border pt-2 text-emphasis font-bold"
          />
        </dl>
      </details>
    </article>
  );
}
