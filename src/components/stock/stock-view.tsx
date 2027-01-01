"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PlusIcon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { AddProduct } from "@/components/stock/add-product";
import { ChangeProduct } from "@/components/stock/change-product";
import { STOCK_STATUS } from "@/components/stock/stock-status";
import { StockTable } from "@/components/stock/stock-table";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { SearchField } from "@/components/ui/search-field";
import { EmptyState } from "@/components/ui/states";
import type { StockItem, StockStatus } from "@/lib/types";

const STATUSES: StockStatus[] = ["EMPTY", "OLD", "LOW", "SAFE"];

export function StockView({ items }: { items: StockItem[] }) {
  const [search, setSearch] = useState("");
  const params = useSearchParams();
  const [status, setStatus] = useState<StockStatus | "ALL">(
    () => STATUSES.find((value) => value === params.get("status")) ?? "ALL",
  );
  const [adding, setAdding] = useState(false);
  const [changing, setChanging] = useState<StockItem | null>(null);
  const [notice, setNotice] = useState("");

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
    setNotice(message);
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
              setNotice("");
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
        <div className="grid grid-cols-1 gap-4 px-4 pb-6 lg:px-6">
          {notice && <Alert tone="success">{notice}</Alert>}
          <SearchField
            label="Cari SKU atau nama barang"
            value={search}
            onValueChange={setSearch}
          />
          <FilterTabs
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
          <p role="status" className="sr-only">
            {visible.length} barang ditampilkan
          </p>
          {visible.length ? (
            <StockTable
              items={visible}
              onChange={(item) => {
                setNotice("");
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
        </div>
      )}
      {adding && <AddProduct items={items} onSaved={finish} onClose={close} />}
      {changing && <ChangeProduct item={changing} onSaved={finish} onClose={close} />}
    </>
  );
}
