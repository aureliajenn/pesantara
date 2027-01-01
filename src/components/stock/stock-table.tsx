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
          key: "item",
          header: "Barang",
          width: "26%",
          cell: (item) => (
            <>
              <span className="block font-semibold">{item.name}</span>
              <span className="text-small text-muted">{item.sku}</span>
            </>
          ),
        },
        {
          key: "price",
          header: "Harga satuan",
          align: "end",
          cell: (item) => formatRupiah(item.price),
        },
        { key: "onHand", header: "Di gudang", align: "end", cell: (item) => item.onHand },
        { key: "locked", header: "Terkunci", align: "end", cell: (item) => item.locked },
        {
          key: "free",
          header: "Stok bebas",
          align: "end",
          cell: ({ freeStock, oldFreeStock }) => (
            <>
              <span className="block font-semibold">{freeStock}</span>
              {oldFreeStock > 0 && (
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
          cell: (item) => <StockStatusText status={item.status} />,
        },
        {
          key: "action",
          header: "Tindakan",
          align: "end",
          actions: true,
          cell: (item) => (
            <Button
              className="w-full xl:w-auto"
              leadingIcon={<EditIcon />}
              aria-label={`Ubah produk ${item.name}`}
              onClick={() => onChange(item)}
            >
              Ubah
            </Button>
          ),
        },
      ]}
    />
  );
}
