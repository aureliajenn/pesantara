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
      <dl className="grid grid-cols-3 gap-4">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-small text-muted">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {promotions.length ? (
        <ul aria-label="Promosi ke toko" className="mt-5 grid grid-cols-1 border-t border-border">
          {promotions.map((promotion) => {
            const item = promotion.items.find(({ sku }) => sku === product.sku);
            return (
              <li key={promotion.id} className="border-b border-border last:border-b-0">
                <button
                  type="button"
                  onClick={() => onOpenPromotion(promotion.id)}
                  className="flex min-h-14 w-full cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl px-2 py-2 text-left hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                >
                  <span>
                    <span className="block font-semibold">{promotion.customerName}</span>
                    {item && (
                      <span className="text-small text-muted">
                        Diskon {item.discountPercent}%, jadi {formatRupiah(item.offerPrice)}/buah
                      </span>
                    )}
                  </span>
                  <PromotionStatusText status={promotion.status} />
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
