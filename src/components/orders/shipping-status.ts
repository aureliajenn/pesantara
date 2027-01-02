import type { ComponentType } from "react";
import { BoxIcon, CheckIcon, CloseIcon, TruckIcon } from "@/components/icons";
import { SHIPPING_LABEL } from "@/lib/order-status";
import type { ShippingStatus } from "@/lib/types";

type Status = { text: string; Icon: ComponentType<{ className?: string }>; color: string };

export const SHIPPING_STATUS: Record<ShippingStatus, Status> = {
  PREPARING: { text: SHIPPING_LABEL.PREPARING, Icon: BoxIcon, color: "text-warning" },
  SHIPPED: { text: SHIPPING_LABEL.SHIPPED, Icon: TruckIcon, color: "text-link" },
  RECEIVED: { text: SHIPPING_LABEL.RECEIVED, Icon: CheckIcon, color: "text-success" },
  CANCELLED: { text: SHIPPING_LABEL.CANCELLED, Icon: CloseIcon, color: "text-foreground-soft" },
};
