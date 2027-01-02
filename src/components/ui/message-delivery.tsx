import type { ComponentType } from "react";
import { CheckIcon, ClockIcon, DoubleCheckIcon, ErrorIcon } from "@/components/icons";
import type { DeliveryStatus } from "@/lib/types";

const DELIVERY: Record<
  DeliveryStatus,
  { text: string; Icon: ComponentType<{ className?: string }>; color: string }
> = {
  PENDING: { text: "Mengirim", Icon: ClockIcon, color: "text-foreground-soft" },
  SENT: { text: "Terkirim", Icon: CheckIcon, color: "text-foreground-soft" },
  READ: { text: "Dibaca", Icon: DoubleCheckIcon, color: "font-medium text-link-strong" },
  FAILED: { text: "Gagal terkirim", Icon: ErrorIcon, color: "text-danger" },
};

type MessageDeliveryProps = { status: DeliveryStatus; readColor?: string; failedText?: string };

// How far a sent message got, next to its time.
export function MessageDelivery({ status, readColor, failedText }: MessageDeliveryProps) {
  const { text, Icon, color } = DELIVERY[status];
  return (
    <span className={`flex items-center gap-1 ${(status === "READ" && readColor) || color}`}>
      <Icon className="size-3.5" />
      {(status === "FAILED" && failedText) || text}
    </span>
  );
}
