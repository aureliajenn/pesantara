import { SHIPPING_STATUS } from "@/components/orders/shipping-status";
import type { ShippingStatus } from "@/lib/types";

export function OrderStatusBadge({ status }: { status: ShippingStatus }) {
  const { text, Icon, color } = SHIPPING_STATUS[status];
  return (
    <span className={`flex items-center gap-1.5 font-medium whitespace-nowrap ${color}`}>
      <Icon className="size-4" />
      {text}
    </span>
  );
}
