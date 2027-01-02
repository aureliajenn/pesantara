"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PlusIcon } from "@/components/icons";
import { useNotice } from "@/components/layout/notice";
import { PageContent } from "@/components/layout/page-content";
import { PageHeader } from "@/components/layout/page-header";
import { AddProduct } from "@/components/stock/add-product";
import { ChangeProduct } from "@/components/stock/change-product";
import { STOCK_STATUS } from "@/components/stock/stock-status";
import { StockTable } from "@/components/stock/stock-table";
import { Button } from "@/components/ui/button";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { SearchField } from "@/components/ui/search-field";
import { EmptyState } from "@/components/ui/states";
import type { StockItem, StockStatus } from "@/lib/types";

const STATUSES: StockStatus[] = ["SAFE", "LOW", "EMPTY", "OLD"];

export function StockView({ items }: { items: StockItem[] }) {
  const [search, setSearch] = useState("");
  const params = useSearchParams();
  const [status, setStatus] = useState<StockStatus | "ALL">(
    () => STATUSES.find((value) => value === params.get("status")) ?? "ALL",
  );
  const [adding, setAdding] = useState(false);
  const [changing, setChanging] = useState<StockItem | null>(null);
  const { showNotice, hideNotice } = useNotice();

  const words = search.trim().toLowerCase().split(/\s+/);
  const matches = items.filter(({ sku, name }) =>
    words.every((word) => `${sku} ${name}`.toLowerCase().includes(word)),
  );
  const visible = matches.filter((item) => status === "ALL" || item.status === status);

  function close() {
    setAdding(false);
    setChanging(null);
  }

  function finish(message: string) {
    showNotice(message);
    close();
  }

  return (
    <>
      <PageHeader
        title="Stok"
        detail={`${items.length} barang`}
        action={
          <Button
            variant="primary"
            leadingIcon={<PlusIcon />}
            onClick={() => {
              hideNotice();
              setAdding(true);
            }}
          >
            Tambah produk
          </Button>
        }
      />
      {!items.length ? (
        <EmptyState
          title="Belum ada barang di gudang"
          description="Tambahkan produk pertama beserta jumlah dan harganya."
        />
      ) : (
        <PageContent>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchField
              label="Cari SKU atau nama barang"
              value={search}
              onValueChange={setSearch}
              className="grow md:max-w-95"
            />
            <FilterTabs
              variant="chips"
              label="Saring status"
              options={[
                { value: "ALL", label: "Semua", count: matches.length },
                ...STATUSES.map((value) => ({
                  value,
                  label: STOCK_STATUS[value].text,
                  count: matches.filter((item) => item.status === value).length,
                })),
              ]}
              value={status}
              onValueChange={setStatus}
            />
          </div>
          <p role="status" className="sr-only">
            {visible.length} barang ditampilkan
          </p>
          {visible.length ? (
            <StockTable
              items={visible}
              onChange={(item) => {
                hideNotice();
                setChanging(item);
              }}
            />
          ) : (
            <EmptyState
              title="Barang tidak ditemukan"
              description="Coba kata lain, atau hapus pencarian dan saringannya."
              action={
                <Button
                  onClick={() => {
                    setSearch("");
                    setStatus("ALL");
                  }}
                >
                  Tampilkan semua barang
                </Button>
              }
            />
          )}
        </PageContent>
      )}
      {adding && <AddProduct items={items} onSaved={finish} onClose={close} />}
      {changing && <ChangeProduct item={changing} onSaved={finish} onClose={close} />}
    </>
  );
}
