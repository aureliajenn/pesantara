"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useState } from "react";
import { SELLER_SEARCH_ID } from "@/components/agent/find-seller-button";
import { SellerAvatar } from "@/components/agent/seller-avatar";
import { SearchField } from "@/components/ui/search-field";
import { formatChatTime } from "@/lib/format";
import type { SellerSummary } from "@/lib/types";

function SellerItem({ seller, active }: { seller: SellerSummary; active: boolean }) {
  const { lastMessage, unreadCount } = seller;

  return (
    <Link
      href={`/agen/${seller.id}`}
      aria-current={active ? "page" : undefined}
      className="flex min-h-16 items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=page]:bg-primary-soft"
    >
      <SellerAvatar seller={seller} />
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="truncate font-semibold">{seller.name}</span>
        <span className="truncate text-small text-muted">
          {lastMessage
            ? `${lastMessage.sender === "CUSTOMER" ? "Anda: " : ""}${lastMessage.text}`
            : `${seller.goods}, ${seller.city}`}
        </span>
      </span>
      {lastMessage && (
        <span className="grid shrink-0 justify-items-end gap-0.5 self-stretch py-0.5">
          <time dateTime={lastMessage.createdAt} className="text-small text-muted">
            {formatChatTime(lastMessage.createdAt)}
          </time>
          {unreadCount > 0 && (
            <span className="min-w-5 rounded-full bg-primary px-1.5 text-center text-caption leading-5 font-semibold text-on-primary">
              {unreadCount}
              <span className="sr-only"> pesan belum dibaca</span>
            </span>
          )}
        </span>
      )}
    </Link>
  );
}

export function SellerList({ sellers }: { sellers: SellerSummary[] }) {
  const activeId = useSelectedLayoutSegment();
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const matches = sellers.filter(({ name, city, goods }) =>
    [name, city, goods].some((text) => text.toLowerCase().includes(query)),
  );
  const ownChats = matches.filter((seller) => seller.lastMessage);
  const others = query ? matches.filter((seller) => !seller.lastMessage) : [];
  const sections = [
    { title: "Chat Anda", items: ownChats },
    { title: "Penjual lain", items: others },
  ].filter((section) => section.items.length > 0);

  return (
    <>
      <div className="shrink-0 px-4 py-2">
        <SearchField
          id={SELLER_SEARCH_ID}
          label="Cari penjual"
          value={search}
          onValueChange={setSearch}
        />
      </div>
      <nav aria-label="Penjual" className="min-h-0 flex-1 overflow-y-auto px-2 py-1 lg:px-3">
        {sections.map(({ title, items }) => (
          <section key={title} aria-label={title}>
            {query && (
              <h2 className="px-3 pt-3 pb-1 text-small font-semibold text-muted">{title}</h2>
            )}
            <ul className="grid grid-cols-1 gap-1">
              {items.map((seller) => (
                <li key={seller.id}>
                  <SellerItem seller={seller} active={seller.id === activeId} />
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!sections.length && (
          <p role="status" className="p-3 text-muted">
            {query
              ? "Penjual tidak ditemukan. Coba nama, kota, atau jenis barang lain."
              : "Belum ada chat. Cari nama penjual, kota, atau jenis barang."}
          </p>
        )}
      </nav>
    </>
  );
}
