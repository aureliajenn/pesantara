import type { ReactNode } from "react";
import { PromotionIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { MessageDelivery } from "@/components/ui/message-delivery";
import { formatClock } from "@/lib/format";
import type { Message, MessageSender } from "@/lib/types";

type MessageBubbleProps = {
  message: Message;
  otherName: string;
  viewer?: MessageSender;
  // Words from the customer that the AI used for the draft.
  highlights?: string[];
  onRetry?: () => void;
};

function highlight(text: string, words: string[]): ReactNode {
  const word = words.find((candidate) => candidate && text.includes(candidate));
  if (!word) return text;
  const start = text.indexOf(word);
  const end = start + word.length;
  return (
    <>
      {highlight(text.slice(0, start), words)}
      <mark className="rounded bg-bubble box-decoration-clone px-1 text-inherit">{word}</mark>
      {highlight(text.slice(end), words)}
    </>
  );
}

export function MessageBubble({
  message,
  otherName,
  viewer = "SALES",
  highlights = [],
  onRetry,
}: MessageBubbleProps) {
  const own = message.sender === viewer;

  return (
    <div className={`grid gap-1 ${own ? "justify-items-end" : "justify-items-start"}`}>
      <div
        className={`max-w-[min(88%,35rem)] rounded-2xl px-4 py-2 ${
          own ? "rounded-br-[5px] bg-bubble" : "rounded-bl-[5px] bg-surface"
        }`}
      >
        <span className="sr-only">{own ? "Anda: " : `${otherName}: `}</span>
        {message.promotionId && message.sender === "SALES" && (
          <p className="flex items-center gap-1 text-caption font-semibold text-link">
            <PromotionIcon className="size-3.5" />
            Promosi
          </p>
        )}
        <p className="wrap-anywhere whitespace-pre-line">
          {own ? message.text : highlight(message.text, highlights)}
        </p>
        <p className="mt-1 flex items-center justify-end gap-2 text-caption text-foreground-soft">
          <time dateTime={message.createdAt}>{formatClock(message.createdAt)}</time>
          {own && message.deliveryStatus && (
            <MessageDelivery
              status={message.deliveryStatus}
              readColor={viewer === "CUSTOMER" ? "font-medium text-foreground-soft" : undefined}
            />
          )}
        </p>
      </div>
      {own && message.deliveryStatus === "FAILED" && onRetry && (
        <Button onClick={onRetry}>Kirim ulang</Button>
      )}
    </div>
  );
}
