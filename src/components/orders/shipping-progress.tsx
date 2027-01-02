import { CheckIcon, ClockIcon } from "@/components/icons";
import { formatDayAndShortMonth } from "@/lib/format";
import { SHIPPING_LABEL } from "@/lib/order-status";
import type { Order } from "@/lib/types";

export function ShippingProgress({ order }: { order: Order }) {
  const steps = [
    { label: SHIPPING_LABEL.PREPARING, done: true, at: null },
    { label: SHIPPING_LABEL.SHIPPED, done: order.shippedAt !== null, at: order.shippedAt },
    { label: SHIPPING_LABEL.RECEIVED, done: order.receivedAt !== null, at: order.receivedAt },
  ];

  return (
    <ol className="flex flex-wrap gap-x-3 gap-y-2 md:gap-x-5">
      {steps.map(({ label, done, at }) => (
        <li
          key={label}
          className={`flex items-center gap-2 ${done ? "font-semibold" : "text-muted"}`}
        >
          {done ? <CheckIcon className="size-4 text-success" /> : <ClockIcon className="size-4" />}
          <span>
            {label}
            {at && (
              <>
                , <time dateTime={at}>{formatDayAndShortMonth(at)}</time>
              </>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}
