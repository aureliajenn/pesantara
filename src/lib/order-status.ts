import type { ShippingStatus } from "@/lib/types";

export const SHIPPING_LABEL: Record<ShippingStatus, string> = {
  PREPARING: "Disiapkan",
  SHIPPED: "Dikirim",
  RECEIVED: "Diterima",
  CANCELLED: "Dibatalkan",
};
