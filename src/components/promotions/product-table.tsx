import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import type { Promotion, PromotionProduct } from "@/lib/types";

type ProductTableProps = {
  products: PromotionProduct[];
  promotions: Promotion[];
  onOpen: (sku: string) => void;
};

export function ProductTable({ products, promotions, onOpen }: ProductTableProps) {
  return (
    <DataTable
      label="Promosi per produk"
      rows={products}
      rowKey={(product) => product.sku}
      columns={[
        {
          key: "product",
          header: "Produk",
          width: "34%",
          cell: (product) => (
            <>
              <span className="block font-semibold">{product.itemName}</span>
              <span className="text-small text-muted">{product.sku}</span>
            </>
          ),
        },
        { key: "age", header: "Lama di gudang", cell: (product) => `${product.daysInWarehouse} hari` },
        {
          key: "stock",
          header: "Stok bebas",
          cell: ({ freeStock }) => (freeStock > 0 ? `${freeStock} buah` : "Habis"),
        },
        {
          key: "promotions",
          header: "Promosi",
          cell: ({ sku }) => {
            const count = promotions.filter(({ items }) =>
              items.some((item) => item.sku === sku),
            ).length;
            return count ? `${count} promosi` : "Belum ada";
          },
        },
        {
          key: "action",
          header: "Tindakan",
          align: "end",
          actions: true,
          cell: ({ sku, itemName }) => (
            <Button
              className="w-full md:w-auto"
              aria-label={`Lihat toko untuk ${itemName}`}
              onClick={() => onOpen(sku)}
            >
              Lihat toko
            </Button>
          ),
        },
      ]}
    />
  );
}
