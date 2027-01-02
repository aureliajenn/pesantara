"use client";

import { useSearchParams, useSelectedLayoutSegment } from "next/navigation";
import { useState } from "react";
import { ChatListItem } from "@/components/chat/chat-list-item";
import { REQUEST_LABEL, REQUEST_STATUS } from "@/components/chat/request-labels";
import { Button } from "@/components/ui/button";
import { FilterMenu } from "@/components/ui/filter-menu";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { SearchField } from "@/components/ui/search-field";
import { EmptyState } from "@/components/ui/states";
import type { ChatSummary } from "@/lib/types";

const ALL = { value: "", label: "Semua" };

const LABEL_OPTIONS = [
  ALL,
  ...Object.entries(REQUEST_LABEL).map(([value, { text }]) => ({ value, label: text })),
];
const STATUS_OPTIONS = [
  ALL,
  ...Object.entries(REQUEST_STATUS).map(([value, { text }]) => ({ value, label: text })),
];

export function ChatList({ chats }: { chats: ChatSummary[] }) {
  const activeId = useSelectedLayoutSegment();
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"all" | "unread">("all");
  const [label, setLabel] = useState("");
  const [status, setStatus] = useState(() => {
    const linked = params.get("status") ?? "";
    return linked in REQUEST_STATUS ? linked : "";
  });

  const query = search.trim().toLowerCase();
  const unreadShops = chats.filter((chat) => chat.unreadCount > 0).length;
  const visibleChats = chats.filter(
    (chat) =>
      chat.customerName.toLowerCase().includes(query) &&
      (view === "all" || chat.unreadCount > 0 || chat.customerId === activeId) &&
      (!label || chat.label === label) &&
      (!status || chat.status === status),
  );

  function clearFilters() {
    setSearch("");
    setView("all");
    setLabel("");
    setStatus("");
  }

  if (!chats.length) {
    return (
      <EmptyState
        title="Belum ada chat"
        description="Chat muncul di sini setelah toko mengirim pesan pertama."
      />
    );
  }

  return (
    <>
      <div className="grid shrink-0 gap-2 px-4 py-2">
        <FilterMenu
          label="Filter chat"
          groups={[
            {
              label: "Jenis chat",
              options: LABEL_OPTIONS,
              value: label,
              onValueChange: setLabel,
            },
            {
              label: "Status",
              options: STATUS_OPTIONS,
              value: status,
              onValueChange: setStatus,
            },
          ]}
        >
          <SearchField label="Cari toko" value={search} onValueChange={setSearch} />
        </FilterMenu>
        <FilterTabs
          label="Saring chat"
          options={[
            { value: "all", label: "Semua" },
            { value: "unread", label: "Belum dibaca", count: unreadShops },
          ]}
          value={view}
          onValueChange={setView}
          className="w-full *:flex-1"
        />
      </div>
      <p role="status" className="sr-only">
        {visibleChats.length} chat ditampilkan
      </p>
      {visibleChats.length ? (
        <ul className="grid grid-cols-1 content-start gap-0.5 p-2 pt-0 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          {visibleChats.map((chat) => (
            <li key={chat.customerId}>
              <ChatListItem chat={chat} active={chat.customerId === activeId} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Tidak ada chat yang cocok"
          action={<Button onClick={clearFilters}>Tampilkan semua</Button>}
        />
      )}
    </>
  );
}
