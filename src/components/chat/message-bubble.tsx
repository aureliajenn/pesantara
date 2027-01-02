import type { ComponentType } from "react";
import { CheckIcon, ClockIcon, DoubleCheckIcon, ErrorIcon, PromotionIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { formatClock } from "@/lib/format";
import type { DeliveryStatus, Message, MessageSender } from "@/lib/types";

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
  otherName: string;
  viewer?: MessageSender;
  onRetry?: () => void;
};

export function MessageBubble({
  message,
  otherName,
  viewer = "SALES",
  onRetry,
}: MessageBubbleProps) {
  const own = message.sender === viewer;
  const delivery = own && message.deliveryStatus && DELIVERY[message.deliveryStatus];

  return (
    <div className={`grid gap-1 ${own ? "justify-items-end" : "justify-items-start"}`}>
      <div
        className={`max-w-[min(88%,35rem)] rounded-2xl px-4 py-2 ${
          own ? "rounded-br-[5px] bg-primary/10" : "rounded-bl-[5px] bg-surface shadow-sm"
        }`}
      >
        <span className="sr-only">{own ? "Anda: " : `${otherName}: `}</span>
        {message.promotionId && message.sender === "SALES" && (
          <p className="flex items-center gap-1 text-caption font-semibold text-link">
            <PromotionIcon className="size-3.5" />
            Promosi
          </p>
        )}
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
      {own && message.deliveryStatus === "FAILED" && onRetry && (
        <Button onClick={onRetry}>Kirim ulang</Button>
      )}
    </div>
  );
}
