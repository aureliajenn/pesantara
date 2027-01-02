import { BoxIcon } from "@/components/icons";
import { PanelTable } from "@/components/ui/panel-table";
import type { Promotion, PromotionProduct } from "@/lib/types";

type ProductTableProps = {
  products: PromotionProduct[];
  promotions: Promotion[];
  onOpen: (sku: string) => void;
};

function PromotionCount({ promotions }: { promotions: Promotion[] }) {
  if (!promotions.length) return "Belum ada";
  const shops = new Set(promotions.map((promotion) => promotion.customerId)).size;
  const proposed = promotions.filter((promotion) => promotion.status === "PROPOSED").length;
  return (
    <>
      <span className="block">{shops} toko</span>
      {proposed > 0 && (
        <span className="block text-small font-semibold text-link">{proposed} perlu disetujui</span>
      )}
    </>
  );
}

export function ProductTable({ products, promotions, onOpen }: ProductTableProps) {
  return (
    <PanelTable
      label="Promosi per produk"
      Icon={BoxIcon}
      rows={products}
      rowKey={(product) => product.sku}
      onOpen={(product) => onOpen(product.sku)}
      columns={[
        {
          key: "product",
          header: "Produk",
          width: "2.2fr",
          narrow: "col-start-2 row-start-1",
          cell: (product) => (
            <>
              <span className="block font-semibold">{product.itemName}</span>
              <span className="text-small text-muted">{product.sku}</span>
            </>
          ),
        },
        {
          key: "age",
          header: "Lama di gudang",
          narrow: "col-start-2 row-start-2 max-lg:text-small max-lg:text-muted",
          cell: (product) => (
            <>
              <span className="lg:hidden">Di gudang </span>
              {product.daysInWarehouse} hari
            </>
          ),
        },
        {
          key: "stock",
          header: "Stok bebas",
          narrow: "col-start-2 row-start-3 max-lg:text-small max-lg:text-muted",
          cell: ({ freeStock }) => (
            <>
              <span className="lg:hidden">Stok bebas </span>
              {freeStock > 0 ? `${freeStock} buah` : "habis"}
            </>
          ),
        },
        {
          key: "promotions",
          header: "Promosi",
          narrow: "col-start-3 row-start-1 max-lg:text-right",
          cell: ({ sku }) => (
            <PromotionCount
              promotions={promotions.filter(({ items }) => items.some((item) => item.sku === sku))}
            />
          ),
        },
      ]}
    />
  );
}
