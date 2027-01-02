import { EditIcon } from "@/components/icons";
import { StockStatusText } from "@/components/stock/stock-status";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { formatRupiah } from "@/lib/format";
import type { StockItem } from "@/lib/types";

type StockTableProps = { items: StockItem[]; onChange: (item: StockItem) => void };

export function StockTable({ items, onChange }: StockTableProps) {
  return (
    <DataTable
      label="Daftar stok"
      rows={items}
      rowKey={(item) => item.sku}
      columns={[
        {
          key: "sku",
          header: "SKU",
          width: "14%",
          cell: (item) => <span className="whitespace-nowrap">{item.sku}</span>,
        },
        {
          key: "item",
          header: "Nama barang",
          width: "16%",
          cell: (item) => <span className="font-semibold">{item.productName}</span>,
        },
        { key: "variant", header: "Varian", cell: (item) => item.variant },
        {
          key: "price",
          header: "Harga satuan",
          align: "end",
          cell: (item) => formatRupiah(item.price),
        },
        { key: "onHand", header: "Stok di gudang", align: "end", cell: (item) => item.onHand },
        { key: "locked", header: "Stok terkunci", align: "end", cell: (item) => item.locked },
        {
          key: "free",
          header: "Stok bebas",
          align: "end",
          cell: ({ freeStock, oldFreeStock }) => (
            <>
              <span className="block font-semibold">{freeStock}</span>
              {oldFreeStock > 0 && oldFreeStock < freeStock && (
                <span className="text-small text-muted">{oldFreeStock} stok lama</span>
              )}
            </>
          ),
        },
        {
          key: "age",
          header: "Umur stok",
          align: "end",
          cell: ({ onHand, daysInWarehouse }) => (onHand ? `${daysInWarehouse} hari` : "Kosong"),
        },
        {
          key: "status",
          header: "Status",
          cell: (item) => (
            <span className="whitespace-nowrap">
              <StockStatusText status={item.status} />
            </span>
          ),
        },
        {
          key: "action",
          header: "Aksi",
          align: "end",
          actions: true,
          corner: true,
          hiddenHeader: true,
          cell: (item) => (
            <Button
              iconOnly
              className="text-primary!"
              aria-label={`Ubah produk ${item.name}`}
              onClick={() => onChange(item)}
            >
              <EditIcon />
            </Button>
          ),
        },
      ]}
    />
  );
}
