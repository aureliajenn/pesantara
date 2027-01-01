import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { formatChatDay, formatClock, formatRupiah } from "@/lib/format";
import { describeLines } from "@/lib/order-lines";
import type { Order } from "@/lib/types";

type OrderTableProps = {
  orders: Order[];
  showShop: boolean;
  onOpen: (orderNumber: string) => void;
};

export function OrderTable({ orders, showShop, onOpen }: OrderTableProps) {
  const columns: DataTableColumn<Order>[] = [
    {
      key: "order",
      header: "Pesanan",
      width: "34%",
      cell: (order) => (
        <>
          <span className="block font-semibold">{order.orderNumber}</span>
          <span className="line-clamp-2 text-small text-muted">{describeLines(order.lines)}</span>
        </>
      ),
    },
    { key: "shop", header: "Toko", cell: (order) => order.customerName },
    {
      key: "time",
      header: "Waktu",
      cell: (order) => (
        <time dateTime={order.orderedAt}>
          {formatChatDay(order.orderedAt)}, {formatClock(order.orderedAt)}
        </time>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (order) => <OrderStatusBadge status={order.shippingStatus} />,
    },
    {
      key: "total",
      header: "Total",
      align: "end",
      cell: (order) => <span className="font-semibold">{formatRupiah(order.total)}</span>,
    },
    {
      key: "action",
      header: "Tindakan",
      align: "end",
      actions: true,
      cell: (order) => (
        <Button
          className="w-full md:w-auto"
          aria-label={`Lihat rincian ${order.orderNumber}`}
          onClick={() => onOpen(order.orderNumber)}
        >
          Lihat rincian
        </Button>
      ),
    },
  ];

  return (
    <DataTable
      label="Daftar pesanan"
      columns={showShop ? columns : columns.filter((column) => column.key !== "shop")}
      rows={orders}
      rowKey={(order) => order.orderNumber}
    />
  );
}
