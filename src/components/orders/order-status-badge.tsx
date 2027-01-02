import { SHIPPING_STATUS } from "@/components/orders/shipping-status";
import { StatusText } from "@/components/ui/status-text";
import type { ShippingStatus } from "@/lib/types";

export function OrderStatusBadge({ status }: { status: ShippingStatus }) {
  return <StatusText {...SHIPPING_STATUS[status]} />;
}

const PILL_BACKGROUND: Record<ShippingStatus, string> = {
  PREPARING: "bg-warning-soft",
  SHIPPED: "bg-primary-soft",
  RECEIVED: "bg-success-soft",
  CANCELLED: "bg-danger-soft",
};

// For the top bar of a pop-up.
export function OrderStatusPill({ status }: { status: ShippingStatus }) {
  return <StatusText {...SHIPPING_STATUS[status]} background={PILL_BACKGROUND[status]} />;
}
