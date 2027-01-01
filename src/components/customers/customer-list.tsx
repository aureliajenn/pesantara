"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";
import { EmptyState } from "@/components/ui/states";
import { formatDayInSentence } from "@/lib/format";
import type { CustomerSummary } from "@/lib/types";

export function CustomerList({ customers }: { customers: CustomerSummary[] }) {
  const activeId = useSelectedLayoutSegment();
  const [search, setSearch] = useState("");
  const visible = customers.filter((customer) =>
    customer.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  if (!customers.length) {
    return <EmptyState title="Belum ada toko" description="Tambahkan toko pertama Anda." />;
  }

  return (
    <>
      <div className="shrink-0 px-4 pb-3">
        <SearchField label="Cari toko" value={search} onValueChange={setSearch} />
      </div>
      <p role="status" className="sr-only">
        {visible.length} toko ditampilkan
      </p>
      {visible.length ? (
        <ul className="grid grid-cols-1 content-start gap-0.5 p-2 pt-0 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          {visible.map(({ id, name, orderCount, lastOrderedAt }) => (
            <li key={id}>
              <Link
                href={`/pelanggan/${id}`}
                aria-current={id === activeId ? "page" : undefined}
                className="grid gap-0.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=page]:bg-primary-soft"
              >
                <span className="truncate font-medium">{name}</span>
                <span className="text-small text-muted">
                  {lastOrderedAt
                    ? `${orderCount} pesanan, terakhir ${formatDayInSentence(lastOrderedAt)}`
                    : "Belum ada pesanan"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Toko tidak ditemukan"
          action={<Button onClick={() => setSearch("")}>Tampilkan semua</Button>}
        />
      )}
    </>
  );
}
