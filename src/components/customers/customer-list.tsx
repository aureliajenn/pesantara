"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { StoreIcon } from "@/components/icons";
import { IconTile } from "@/components/ui/icon-tile";
import { EmptyState } from "@/components/ui/states";
import { formatShortDate } from "@/lib/format";
import type { CustomerSummary } from "@/lib/types";

export function CustomerList({ customers }: { customers: CustomerSummary[] }) {
  const activeId = useSelectedLayoutSegment();

  if (!customers.length) {
    return <EmptyState title="Belum ada toko" description="Tambahkan toko pertama Anda." />;
  }

  return (
    <ul className="grid grid-cols-1 content-start gap-0.5 p-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
      {customers.map(({ id, name, lastOrderedAt }) => (
        <li key={id}>
          <Link
            href={`/pelanggan/${id}`}
            aria-current={id === activeId ? "page" : undefined}
            className="flex items-center gap-3 rounded-xl px-4 py-2 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=page]:bg-primary-soft"
          >
            <IconTile Icon={StoreIcon} />
            <span className="min-w-0">
              <span className="block truncate font-medium">{name}</span>
              <span className="block truncate text-small text-muted">
                {lastOrderedAt
                  ? `Pesanan terakhir ${formatShortDate(lastOrderedAt)}`
                  : "Belum ada pesanan"}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
