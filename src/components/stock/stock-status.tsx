import type { ComponentType } from "react";
import { CheckIcon, ClockIcon, CloseIcon, WarningIcon } from "@/components/icons";
import { StatusText } from "@/components/ui/status-text";
import type { StockStatus } from "@/lib/types";

type Details = { text: string; Icon: ComponentType<{ className?: string }>; color: string };

export const STOCK_STATUS: Record<StockStatus, Details> = {
  EMPTY: { text: "Habis", Icon: CloseIcon, color: "text-danger" },
  OLD: { text: "Stok lama", Icon: ClockIcon, color: "text-link" },
  LOW: { text: "Menipis", Icon: WarningIcon, color: "text-warning" },
  SAFE: { text: "Aman", Icon: CheckIcon, color: "text-success" },
};

export function StockStatusText({ status }: { status: StockStatus }) {
  return <StatusText {...STOCK_STATUS[status]} />;
}
