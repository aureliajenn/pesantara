import { formatRupiah } from "@/lib/format";
import type { PromotionItem } from "@/lib/types";

// The items of a promotion with more than one item.
export function PromotionItems({ items }: { items: PromotionItem[] }) {
  return (
    <ul aria-label="Barang promosi" className="grid grid-cols-1 gap-2">
      {items.map((item) => (
        <li key={item.sku} className="flex justify-between gap-3 rounded-2xl bg-background p-3">
          <div className="grid min-w-0 content-start gap-0.5">
            <span className="font-semibold">{item.itemName}</span>
            <span className="text-small text-muted">
              {item.onHand} buah di gudang, {item.daysInWarehouse} hari
            </span>
          </div>
          <div className="grid shrink-0 content-start gap-0.5 text-right">
            <span className="font-semibold text-danger">Diskon {item.discountPercent}%</span>
            <span className="text-small text-muted">
              {formatRupiah(item.unitPrice)} jadi {formatRupiah(item.offerPrice)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
