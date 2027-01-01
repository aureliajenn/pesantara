import { CheckIcon, ClockIcon } from "@/components/icons";
import { formatChatDay, formatClock } from "@/lib/format";
import { SHIPPING_LABEL } from "@/lib/order-status";
import type { Order } from "@/lib/types";

export function ShippingProgress({ order }: { order: Order }) {
  const steps = [
    { label: SHIPPING_LABEL.PREPARING, at: order.orderedAt },
    { label: SHIPPING_LABEL.SHIPPED, at: order.shippedAt },
    { label: SHIPPING_LABEL.RECEIVED, at: order.receivedAt },
  ];

  return (
    <ol className="grid grid-cols-3 gap-2">
      {steps.map(({ label, at }) => (
        <li
          key={label}
          className={`border-t-2 pt-2 ${at ? "border-success" : "border-border-strong text-muted"}`}
        >
          <p className="flex items-center gap-1.5 font-semibold">
            {at ? (
              <CheckIcon className="size-4 text-success" />
            ) : (
              <ClockIcon className="size-4" />
            )}
            {label}
          </p>
          <p className="text-small text-muted">
            {at ? (
              <time dateTime={at}>
                {formatChatDay(at)}, {formatClock(at)}
              </time>
            ) : (
              "Belum"
            )}
          </p>
        </li>
      ))}
    </ol>
  );
}
