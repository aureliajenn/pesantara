import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { formatChatDay, formatRupiah } from "@/lib/format";
import type { ShopOrderSummary } from "@/lib/types";

type ShopTableProps = {
  shops: ShopOrderSummary[];
  onOpen: (customerId: string) => void;
};

export function ShopTable({ shops, onOpen }: ShopTableProps) {
  return (
    <DataTable
      label="Pesanan per toko"
      rows={shops}
      rowKey={(shop) => shop.customerId}
      columns={[
        {
          key: "shop",
          header: "Toko",
          width: "30%",
          cell: (shop) => <span className="font-semibold">{shop.customerName}</span>,
        },
        { key: "count", header: "Pesanan", cell: (shop) => `${shop.orderCount} pesanan` },
        {
          key: "last",
          header: "Terakhir",
          cell: (shop) => (
            <time dateTime={shop.lastOrderedAt}>{formatChatDay(shop.lastOrderedAt)}</time>
          ),
        },
        { key: "discount", header: "Potongan", cell: (shop) => `${shop.discountPercent}%` },
        {
          key: "total",
          header: "Total",
          align: "end",
          cell: (shop) => <span className="font-semibold">{formatRupiah(shop.total)}</span>,
        },
        {
          key: "action",
          header: "Tindakan",
          align: "end",
          actions: true,
          cell: (shop) => (
            <Button
              className="w-full md:w-auto"
              aria-label={`Lihat pesanan ${shop.customerName}`}
              onClick={() => onOpen(shop.customerId)}
            >
              Lihat pesanan
            </Button>
          ),
        },
      ]}
    />
  );
}
