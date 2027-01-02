import { StoreIcon } from "@/components/icons";
import { PanelTable } from "@/components/ui/panel-table";
import { formatChatDay, formatRupiah } from "@/lib/format";
import type { ShopOrderSummary } from "@/lib/types";

type ShopTableProps = {
  shops: ShopOrderSummary[];
  onOpen: (customerId: string) => void;
};

export function ShopTable({ shops, onOpen }: ShopTableProps) {
  return (
    <PanelTable
      label="Pesanan per toko"
      Icon={StoreIcon}
      rows={shops}
      rowKey={(shop) => shop.customerId}
      onOpen={(shop) => onOpen(shop.customerId)}
      columns={[
        {
          key: "shop",
          header: "Toko",
          width: "2fr",
          narrow: "col-start-2 row-start-1",
          cell: (shop) => (
            <>
              <span className="block font-semibold">{shop.customerName}</span>
              <span className="block text-small text-muted">Potongan {shop.discountPercent}%</span>
            </>
          ),
        },
        {
          key: "count",
          header: "Pesanan",
          narrow: "col-start-2 row-start-2 max-lg:text-small",
          cell: (shop) => `${shop.orderCount} pesanan`,
        },
        {
          key: "last",
          header: "Terakhir",
          width: "1.2fr",
          narrow: "col-start-3 row-start-2 text-small text-foreground-soft",
          cell: (shop) => (
            <time dateTime={shop.lastOrderedAt}>{formatChatDay(shop.lastOrderedAt)}</time>
          ),
        },
        {
          key: "total",
          header: "Total disetujui",
          align: "end",
          narrow: "col-start-3 row-start-1",
          cell: (shop) => <span className="font-semibold">{formatRupiah(shop.total)}</span>,
        },
      ]}
    />
  );
}
