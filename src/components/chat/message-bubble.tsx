import type { ComponentType } from "react";
import { CheckIcon, ClockIcon, DoubleCheckIcon, ErrorIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { formatClock } from "@/lib/format";
import type { DeliveryStatus, Message } from "@/lib/types";

const DELIVERY: Record<
  DeliveryStatus,
  { text: string; Icon: ComponentType<{ className?: string }>; color: string }
> = {
  PENDING: { text: "Mengirim", Icon: ClockIcon, color: "text-foreground-soft" },
  SENT: { text: "Terkirim", Icon: CheckIcon, color: "text-foreground-soft" },
  READ: { text: "Dibaca", Icon: DoubleCheckIcon, color: "text-link" },
  FAILED: { text: "Gagal terkirim", Icon: ErrorIcon, color: "text-danger" },
};

type MessageBubbleProps = {
  message: Message;
  customerName: string;
  onRetry?: () => void;
};

export function MessageBubble({ message, customerName, onRetry }: MessageBubbleProps) {
  const fromSales = message.sender === "SALES";
  const delivery = message.deliveryStatus && DELIVERY[message.deliveryStatus];

  return (
    <div className={`grid gap-1 ${fromSales ? "justify-items-end" : "justify-items-start"}`}>
      <div
        className={`max-w-[min(88%,35rem)] rounded-2xl px-4 py-2 ${
          fromSales ? "rounded-br-[5px] bg-primary/15" : "rounded-bl-[5px] bg-surface shadow-sm"
        }`}
      >
        <span className="sr-only">{fromSales ? "Anda: " : `${customerName}: `}</span>
        <p className="wrap-anywhere whitespace-pre-line">{message.text}</p>
        <p className="mt-1 flex items-center justify-end gap-2 text-caption text-foreground-soft">
          <time dateTime={message.createdAt}>{formatClock(message.createdAt)}</time>
          {delivery && (
            <span className={`flex items-center gap-1 ${delivery.color}`}>
              <delivery.Icon className="size-3.5" />
              {delivery.text}
            </span>
          )}
        </p>
      </div>
      {message.deliveryStatus === "FAILED" && onRetry && (
        <Button onClick={onRetry}>Kirim ulang</Button>
      )}
    </div>
  );
}
