import { HomeSection } from "@/components/home/home-section";
import type { StockItem } from "@/lib/types";

export function AvailableStock({ items }: { items: StockItem[] }) {
  const lowest = Math.min(...items.map((item) => item.freeStock));

  return (
    <HomeSection title="Stok tersedia" href="/stok" linkLabel="Lihat semua stok">
      {items.length ? (
        <ul className="divide-y divide-border lg:pt-2">
          {items.map(({ sku, productName, variant, freeStock }) => (
            <li key={sku} className="flex items-center justify-between gap-3 py-2 lg:min-h-13.5">
              <span className="min-w-0">
                <span className="block font-medium">{productName}</span>
                <span className="block text-small text-muted">{variant}</span>
              </span>
              <span className="text-right">
                <span className="block text-emphasis font-semibold">
                  {freeStock}
                  <span className="sr-only"> buah</span>
                </span>
                {freeStock === lowest && (
                  <span className="block text-small font-semibold text-warning">
                    Paling sedikit
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-2 text-muted">Semua stok habis.</p>
      )}
    </HomeSection>
  );
}
