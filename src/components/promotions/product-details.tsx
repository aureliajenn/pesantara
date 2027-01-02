import { ChevronRightIcon } from "@/components/icons";
import { PromotionStatusText } from "@/components/promotions/promotion-status";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { formatRupiah } from "@/lib/format";
import type { Promotion, PromotionProduct } from "@/lib/types";

type ProductDetailsProps = {
  product: PromotionProduct;
  promotions: Promotion[];
  onOpenPromotion: (id: string) => void;
  onCreate: () => void;
  onClose: () => void;
};

export function ProductDetails({
  product,
  promotions,
  onOpenPromotion,
  onCreate,
  onClose,
}: ProductDetailsProps) {
  const details = [
    { label: "Harga satuan", value: formatRupiah(product.unitPrice) },
    { label: "Lama di gudang", value: `${product.daysInWarehouse} hari` },
    { label: "Stok bebas", value: `${product.freeStock} buah` },
  ];

  return (
    <Modal
      open
      onClose={onClose}
      title={product.itemName}
      description={product.sku}
      footer={
        <>
          <Button onClick={onClose}>Tutup</Button>
          <Button variant="primary" disabled={product.freeStock < 1} onClick={onCreate}>
            Buat promosi
          </Button>
        </>
      }
    >
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-small text-muted">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {promotions.length ? (
        <ul aria-label="Promosi ke toko" className="mt-5 grid grid-cols-1">
          {promotions.map((promotion) => {
            const item = promotion.items.find(({ sku }) => sku === product.sku);
            return (
              <li key={promotion.id} className="border-b border-border last:border-b-0">
                <button
                  type="button"
                  onClick={() => onOpenPromotion(promotion.id)}
                  className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-2 py-3 text-left hover:bg-menu-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="grid min-w-0 flex-1 gap-1">
                    <span className="font-semibold">{promotion.customerName}</span>
                    {item && (
                      <span className="text-small text-muted">
                        {formatRupiah(item.offerPrice)} per buah
                      </span>
                    )}
                  </span>
                  <span className="grid justify-items-end gap-1">
                    {item && (
                      <span className="font-semibold text-danger">
                        Diskon {item.discountPercent}%
                      </span>
                    )}
                    <PromotionStatusText status={promotion.status} />
                  </span>
                  <ChevronRightIcon className="size-4.5 shrink-0 text-muted" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-5 border-t border-border pt-4 text-muted">
          Belum ada toko yang ditawari barang ini.
        </p>
      )}
    </Modal>
  );
}
