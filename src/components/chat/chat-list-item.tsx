import Link from "next/link";
import { CHANNEL, REQUEST_LABEL, REQUEST_STATUS } from "@/components/chat/request-labels";
import { formatChatTime } from "@/lib/format";
import type { ChatSummary } from "@/lib/types";

export function ChatListItem({ chat, active }: { chat: ChatSummary; active: boolean }) {
  const label = REQUEST_LABEL[chat.label];
  const status = REQUEST_STATUS[chat.status];
  const unread = chat.unreadCount > 0;

  return (
    <Link
      href={`/chat/${chat.customerId}`}
      aria-current={active ? "page" : undefined}
      data-unread={unread || undefined}
      className="group grid grid-cols-1 gap-1 rounded-xl px-3 py-2.5 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=page]:bg-primary-soft"
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className="truncate font-medium group-data-unread:font-bold">{chat.customerName}</span>
        <time
          dateTime={chat.lastMessage.createdAt}
          className="shrink-0 text-small text-muted group-data-unread:font-semibold group-data-unread:text-link"
        >
          {formatChatTime(chat.lastMessage.createdAt)}
        </time>
      </span>
      <span className="flex min-h-5 items-center justify-between gap-2">
        <span className="truncate text-muted group-data-unread:font-medium group-data-unread:text-foreground">
          {chat.lastMessage.sender === "SALES" && "Anda: "}
          {chat.lastMessage.text}
        </span>
        {unread && (
          <span className="min-w-5 shrink-0 rounded-full bg-primary px-1.5 text-center text-caption leading-5 font-semibold text-on-primary">
            {chat.unreadCount}
            <span className="sr-only"> belum dibaca</span>
          </span>
        )}
      </span>
      <span className="flex w-fit items-center gap-1.5 rounded-full border border-border-strong bg-surface px-2 py-0.5 text-caption font-semibold text-foreground-soft">
        <label.Icon className="size-3.5" />
        {label.text}
      </span>
      <span className="flex items-center justify-between gap-2 text-small">
        <span className={`flex items-center gap-1.5 font-medium ${status.color}`}>
          <status.Icon className="size-3.5" />
          {status.text}
        </span>
        <span className="text-muted">{CHANNEL[chat.channel]}</span>
      </span>
    </Link>
  );
}
