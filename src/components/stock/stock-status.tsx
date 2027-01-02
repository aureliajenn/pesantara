import type { ComponentType } from "react";
import { CheckIcon, ClockIcon, CloseIcon, WarningIcon } from "@/components/icons";
import type { StockStatus } from "@/lib/types";

type Details = { text: string; Icon: ComponentType<{ className?: string }>; color: string };

export const STOCK_STATUS: Record<StockStatus, Details> = {
  EMPTY: { text: "Habis", Icon: CloseIcon, color: "text-danger" },
  OLD: { text: "Stok lama", Icon: ClockIcon, color: "text-warning" },
  LOW: { text: "Menipis", Icon: WarningIcon, color: "text-warning" },
  SAFE: { text: "Aman", Icon: CheckIcon, color: "text-success" },
};

export function StockStatusText({ status }: { status: StockStatus }) {
  const { text, Icon, color } = STOCK_STATUS[status];
  return (
    <span className={`flex items-center gap-1.5 font-medium whitespace-nowrap ${color}`}>
      <Icon className="size-4 shrink-0" />
      {text}
    </span>
  );
}
