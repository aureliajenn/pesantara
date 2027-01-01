"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronLeftIcon, DownloadIcon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { OrderDetails } from "@/components/orders/order-details";
import { OrderTable } from "@/components/orders/order-table";
import { ShopSummary } from "@/components/orders/shop-summary";
import { ShopTable } from "@/components/orders/shop-table";
import { Button } from "@/components/ui/button";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { SearchField } from "@/components/ui/search-field";
import { SelectField } from "@/components/ui/select-field";
import { EmptyState } from "@/components/ui/states";
import { ordersToCsv } from "@/lib/order-csv";
import { SHIPPING_LABEL } from "@/lib/order-status";
import type { Order, ShippingStatus, ShopOrderSummary } from "@/lib/types";

const STATUSES: ShippingStatus[] = ["PREPARING", "SHIPPED", "RECEIVED", "CANCELLED"];

const SORTS = {
  newest: { label: "Terbaru", compare: (a, b) => b.orderedAt.localeCompare(a.orderedAt) },
  oldest: { label: "Terlama", compare: (a, b) => a.orderedAt.localeCompare(b.orderedAt) },
  status: {
    label: "Status",
    compare: (a, b) => STATUSES.indexOf(a.shippingStatus) - STATUSES.indexOf(b.shippingStatus),
  },
  highest: { label: "Total terbesar", compare: (a, b) => b.total - a.total },
  lowest: { label: "Total terkecil", compare: (a, b) => a.total - b.total },
} satisfies Record<string, { label: string; compare: (a: Order, b: Order) => number }>;

type Sort = keyof typeof SORTS;

const SORT_OPTIONS = Object.entries(SORTS).map(([value, { label }]) => ({ value, label }));

// The address keeps the open order and shop, so both can be linked to.
function changeParams(changes: Record<string, string | null>) {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  window.history.pushState(null, "", query ? `?${query}` : window.location.pathname);
}

function downloadCsv(orders: Order[]) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
  // The byte order mark makes Excel read the file as UTF-8.
  const file = new Blob(["\uFEFF", ordersToCsv(orders)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pesanan-${day}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type OrdersViewProps = { orders: Order[]; shops: ShopOrderSummary[] };

export function OrdersView({ orders, shops }: OrdersViewProps) {
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"orders" | "shops">("orders");
  const [status, setStatus] = useState<ShippingStatus | "ALL">("ALL");
  const [sort, setSort] = useState<Sort>("newest");

  const openOrder = orders.find((order) => order.orderNumber === params.get("nomor"));
  const openShop = shops.find((shop) => shop.customerId === params.get("toko"));
  const query = search.trim().toLowerCase();
  const byShop = view === "shops" && !openShop;

  const matches = orders.filter(
    (order) =>
      (!openShop || order.customerId === openShop.customerId) &&
      `${order.orderNumber} ${order.customerName}`.toLowerCase().includes(query),
  );
  const visibleOrders = matches
    .filter((order) => status === "ALL" || order.shippingStatus === status)
    .sort(SORTS[sort].compare);
  const visibleShops = shops.filter((shop) =>
    matches.some((order) => order.customerId === shop.customerId),
  );
  const exported = byShop ? matches : visibleOrders;
  const isEmpty = byShop ? !visibleShops.length : !visibleOrders.length;

  function clearFilters() {
    setSearch("");
    setStatus("ALL");
  }

  return (
    <>
      <PageHeader
        title={openShop ? openShop.customerName : "Pesanan"}
        detail={openShop ? `${openShop.orderCount} pesanan` : undefined}
        leading={
          openShop && (
            <Button
              variant="ghost"
              iconOnly
              aria-label="Kembali ke semua pesanan"
              onClick={() => changeParams({ toko: null })}
            >
              <ChevronLeftIcon />
            </Button>
          )
        }
        action={
          <Button
            leadingIcon={<DownloadIcon />}
            disabled={!exported.length}
            onClick={() => downloadCsv(exported)}
          >
            Ekspor CSV
          </Button>
        }
      />
      {!orders.length ? (
        <EmptyState
          title="Belum ada pesanan"
          description="Pesanan muncul di sini setelah disetujui di Chat."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 px-4 pb-6 lg:px-6">
          {openShop && <ShopSummary shop={openShop} />}
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_12rem] md:items-end">
            <SearchField
              label="Cari nomor pesanan atau toko"
              value={search}
              onValueChange={setSearch}
            />
            {!byShop && (
              <SelectField
                label="Urutkan"
                options={SORT_OPTIONS}
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
              />
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {!openShop && (
              <FilterTabs
                label="Tampilan pesanan"
                options={[
                  { value: "orders", label: "Semua pesanan" },
                  { value: "shops", label: "Per toko" },
                ]}
                value={view}
                onValueChange={setView}
              />
            )}
            {!byShop && (
              <FilterTabs
                label="Saring status"
                options={[
                  { value: "ALL", label: "Semua status", count: matches.length },
                  ...STATUSES.map((value) => ({
                    value,
                    label: SHIPPING_LABEL[value],
                    count: matches.filter((order) => order.shippingStatus === value).length,
                  })),
                ]}
                value={status}
                onValueChange={setStatus}
              />
            )}
          </div>
          <p role="status" className="sr-only">
            {byShop ? `${visibleShops.length} toko` : `${visibleOrders.length} pesanan`} ditampilkan
          </p>
          {isEmpty ? (
            <EmptyState
              title="Pesanan tidak ditemukan"
              description="Coba nomor, nama toko, atau status lain."
              action={<Button onClick={clearFilters}>Tampilkan semua</Button>}
            />
          ) : byShop ? (
            <ShopTable
              shops={visibleShops}
              onOpen={(customerId) => {
                clearFilters();
                changeParams({ toko: customerId });
              }}
            />
          ) : (
            <OrderTable
              orders={visibleOrders}
              showShop={!openShop}
              onOpen={(orderNumber) => changeParams({ nomor: orderNumber })}
            />
          )}
        </div>
      )}
      {openOrder && (
        <OrderDetails
          key={openOrder.orderNumber}
          order={openOrder}
          onClose={() => changeParams({ nomor: null })}
        />
      )}
    </>
  );
}
