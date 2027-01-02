import Link from "next/link";
import { REQUEST_STATUS } from "@/components/chat/request-labels";
import type { ChatSummary, RequestStatus } from "@/lib/types";

const STATUSES: RequestStatus[] = [
  "WAITING_APPROVAL",
  "PROCESSING",
  "WAITING_CUSTOMER",
  "FAILED",
  "COMPLETED",
];

export function StatusCounts({ chats }: { chats: ChatSummary[] }) {
  return (
    <nav aria-label="Chat menurut status">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {STATUSES.map((status) => {
          const { text, Icon, color } = REQUEST_STATUS[status];
          return (
            <li key={status} className="grid">
              <Link
                href={`/chat?status=${status}`}
                className="flex min-h-18 items-center justify-between gap-3 rounded-panel bg-surface px-4 py-3 shadow-panel transition-colors hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className={`flex items-center gap-2 font-medium ${color}`}>
                  <Icon className="size-4 shrink-0" />
                  {text}
                </span>
                <span className="text-heading font-bold">
                  {chats.filter((chat) => chat.status === status).length}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
