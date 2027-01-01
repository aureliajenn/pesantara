import { formatRupiah } from "@/lib/format";
import type { ShopOrderSummary } from "@/lib/types";

export function ShopSummary({ shop }: { shop: ShopOrderSummary }) {
  const items = [
    { label: "Potongan toko", value: `${shop.discountPercent}%` },
    { label: "Total pesanan", value: formatRupiah(shop.total) },
    { label: "Total potongan toko", value: formatRupiah(shop.shopDiscountTotal) },
    { label: "Total diskon tawaran", value: formatRupiah(shop.offerDiscountTotal) },
  ];

  return (
    <dl
      aria-label="Ringkasan diskon"
      className="grid grid-cols-2 gap-4 rounded-panel bg-surface p-4 shadow-panel lg:grid-cols-4 lg:p-5"
    >
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-small text-muted">{label}</dt>
          <dd className="text-emphasis font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
