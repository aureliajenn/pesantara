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
      <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:p-0">
        {STATUSES.map((status) => {
          const { text, Icon, color } = REQUEST_STATUS[status];
          return (
            <li key={status} className="grid max-md:w-29 max-md:shrink-0">
              <Link
                href={`/chat?status=${status}`}
                className="grid grid-cols-[minmax(0,1fr)_auto] content-start items-center gap-x-2 gap-y-0.5 rounded-panel bg-surface px-4 py-3 shadow-panel transition-colors hover:bg-[#fafafc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="order-2 col-span-2 text-small">{text}</span>
                <span className="text-title font-semibold tracking-[-0.02em]">
                  {chats.filter((chat) => chat.status === status).length}
                </span>
                <Icon className={`order-1 size-5 ${color}`} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
