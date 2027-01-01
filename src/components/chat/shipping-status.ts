import type { ComponentType } from "react";
import { BoxIcon, CheckIcon, CloseIcon, TruckIcon } from "@/components/icons";
import type { ShippingStatus } from "@/lib/types";

type Status = { text: string; Icon: ComponentType<{ className?: string }>; color: string };

export const SHIPPING_STATUS: Record<ShippingStatus, Status> = {
  PREPARING: { text: "Disiapkan", Icon: BoxIcon, color: "text-warning" },
  SHIPPED: { text: "Dikirim", Icon: TruckIcon, color: "text-link" },
  RECEIVED: { text: "Diterima", Icon: CheckIcon, color: "text-success" },
  CANCELLED: { text: "Dibatalkan", Icon: CloseIcon, color: "text-foreground-soft" },
};
