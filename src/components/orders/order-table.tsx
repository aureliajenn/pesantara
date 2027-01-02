import { OrderIcon } from "@/components/icons";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { PanelTable, type PanelTableColumn } from "@/components/ui/panel-table";
import { formatClock, formatRupiah, formatShortDate } from "@/lib/format";
import { describeLines } from "@/lib/order-lines";
import type { Order } from "@/lib/types";

type OrderTableProps = {
  orders: Order[];
  showShop: boolean;
  onOpen: (orderNumber: string) => void;
};

export function OrderTable({ orders, showShop, onOpen }: OrderTableProps) {
  const columns: PanelTableColumn<Order>[] = [
    {
      key: "order",
      header: "Pesanan",
      width: "2.1fr",
      narrow: "col-start-2 row-start-1",
      cell: (order) => (
        <>
          <span className="block font-semibold">Pesanan {order.orderNumber}</span>
          <span className="line-clamp-2 text-small text-muted">{describeLines(order.lines)}</span>
        </>
      ),
    },
    {
      key: "shop",
      header: "Toko",
      width: "1.1fr",
      narrow: "col-start-2 row-start-2 max-lg:text-small",
      cell: (order) => order.customerName,
    },
    {
      key: "time",
      header: "Waktu",
      width: "1.2fr",
      narrow: "col-start-2 row-start-3 text-small text-muted",
      cell: (order) => (
        <time dateTime={order.orderedAt}>
          {formatShortDate(order.orderedAt)}, {formatClock(order.orderedAt)}
        </time>
      ),
    },
    {
      key: "status",
      header: "Status",
      width: "1.2fr",
      narrow: "col-start-3 row-start-2",
      cell: (order) => <OrderStatusBadge status={order.shippingStatus} />,
    },
    {
      key: "total",
      header: "Total",
      align: "end",
      narrow: "col-start-3 row-start-1",
      cell: (order) => <span className="font-semibold">{formatRupiah(order.total)}</span>,
    },
  ];

  return (
    <PanelTable
      label="Daftar pesanan"
      Icon={OrderIcon}
      columns={showShop ? columns : columns.filter((column) => column.key !== "shop")}
      rows={orders}
      rowKey={(order) => order.orderNumber}
      onOpen={(order) => onOpen(order.orderNumber)}
    />
  );
}
