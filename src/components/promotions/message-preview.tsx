import { CheckIcon, ReplyArrowIcon } from "@/components/icons";
import { MessageDelivery } from "@/components/ui/message-delivery";
import { formatClock } from "@/lib/format";
import type { DeliveryStatus } from "@/lib/types";

// The two answers the customer can choose under the message.
export const PROMOTION_ANSWERS = ["Mau", "Tidak dulu"];

type MessagePreviewProps = {
  text: string;
  // Both are left out until the message is sent.
  sentAt?: string | null;
  deliveryStatus?: DeliveryStatus | null;
  answer?: string | null;
};

export function MessagePreview({ text, sentAt, deliveryStatus, answer }: MessagePreviewProps) {
  return (
    <div className="grid grid-cols-1 gap-1 rounded-2xl bg-tile p-4">
      <div className="rounded-2xl rounded-br-[5px] bg-bubble px-4 py-2">
        <p className="wrap-anywhere whitespace-pre-line">{text}</p>
        {sentAt && deliveryStatus && (
          <p className="mt-1 flex items-center justify-end gap-2 text-caption text-foreground-soft">
            <time dateTime={sentAt}>{formatClock(sentAt)}</time>
            <MessageDelivery status={deliveryStatus} failedText="Gagal dikirim" />
          </p>
        )}
      </div>
      <ul aria-label="Tombol untuk pelanggan" className="grid grid-cols-1 gap-1">
        {PROMOTION_ANSWERS.map((option) => (
          <li
            key={option}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-surface px-4 py-1 font-semibold text-link-strong ring-1 ring-border-strong ring-inset lg:min-h-9"
          >
            {option === answer ? (
              <CheckIcon className="size-4" />
            ) : (
              <ReplyArrowIcon className="size-4" />
            )}
            {option === answer ? `${option}, dipilih pelanggan` : option}
          </li>
        ))}
      </ul>
    </div>
  );
}
