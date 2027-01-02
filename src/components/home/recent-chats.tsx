import { REQUEST_STATUS } from "@/components/chat/request-labels";
import { HomeSection } from "@/components/home/home-section";
import { IconRow } from "@/components/ui/icon-row";
import { formatChatTime } from "@/lib/format";
import type { ChatSummary } from "@/lib/types";

export function RecentChats({ chats }: { chats: ChatSummary[] }) {
  return (
    <HomeSection title="Chat terbaru" href="/chat" linkLabel="Lihat semua chat">
      <div className="flex-1 rounded-panel bg-surface p-2 shadow-panel">
        {chats.length ? (
          <ul className="grid grid-cols-1 gap-0.5">
            {chats.map(({ customerId, customerName, status, lastMessage }) => (
              <li key={customerId}>
                <IconRow
                  href={`/chat/${customerId}`}
                  Icon={REQUEST_STATUS[status].Icon}
                  iconColor={REQUEST_STATUS[status].color}
                  label={
                    <>
                      {customerName}
                      <span className="sr-only">, {REQUEST_STATUS[status].text}</span>
                    </>
                  }
                  trailing={
                    <time
                      dateTime={lastMessage.createdAt}
                      className="shrink-0 text-small text-muted"
                    >
                      {formatChatTime(lastMessage.createdAt)}
                    </time>
                  }
                >
                  {lastMessage.text}
                </IconRow>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-3 text-muted">Chat muncul di sini setelah toko mengirim pesan pertama.</p>
        )}
      </div>
    </HomeSection>
  );
}
