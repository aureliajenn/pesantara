import type { ReactNode } from "react";
import { HomeSection } from "@/components/home/home-section";
import { CheckIcon, ChevronDownIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button-link";
import type { Promotion, StockItem } from "@/lib/types";

const OPEN_STATUSES: Promotion["status"][] = ["PROPOSED", "SENT", "SEND_FAILED", "ACCEPTED"];

type OldStockProps = { items: StockItem[]; promotions: Promotion[] };

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <dt className="text-foreground-soft">{label}</dt>
      <dd className="flex items-center gap-2 font-semibold">{children}</dd>
    </div>
  );
}

function OldStockItem({ item, promotions }: { item: StockItem; promotions: Promotion[] }) {
  const { sku, name, productName, variant, oldFreeStock, daysInWarehouse } = item;
  const shops = new Set(promotions.map((promotion) => promotion.customerId)).size;
  const discounts = promotions.flatMap((promotion) =>
    promotion.items
      .filter((promoted) => promoted.sku === sku)
      .map((promoted) => promoted.discountPercent),
  );

  return (
    <details className="group">
      <summary className="flex min-h-15 cursor-pointer list-none items-center gap-2 rounded-lg py-2 focus-visible:outline-2 focus-visible:outline-primary lg:min-h-13.5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{productName}</span>
          <span className="block text-small text-muted">{variant}</span>
        </span>
        <span className="text-emphasis font-semibold">
          {oldFreeStock}
          <span className="sr-only"> buah</span>
        </span>
        <ChevronDownIcon className="size-4.5 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="mb-3 rounded-xl bg-background px-4 py-1 pb-3">
        <dl className="divide-y divide-border">
          <Fact label="Lama di gudang">{daysInWarehouse} hari</Fact>
          <Fact label="Potensi promosi">
            {shops > 0 ? (
              <span className="flex items-center gap-2 text-success">
                <CheckIcon className="size-4" />
                Ada
              </span>
            ) : (
              "Belum ada"
            )}
          </Fact>
          {shops > 0 && (
            <>
              <Fact label="Toko yang cocok">{shops} toko</Fact>
              <Fact label="Diskon usulan">{Math.max(...discounts)}%</Fact>
            </>
          )}
        </dl>
        <ButtonLink
          href={`/promosi?barang=${sku}${shops > 0 ? "" : "&buat=baru"}`}
          aria-label={`${shops > 0 ? "Lihat" : "Buat"} promosi ${name}`}
          className="mt-2 w-full"
        >
          {shops > 0 ? "Lihat promosi" : "Buat promosi"}
        </ButtonLink>
      </div>
    </details>
  );
}

export function OldStock({ items, promotions }: OldStockProps) {
  const open = promotions.filter((promotion) => OPEN_STATUSES.includes(promotion.status));

  return (
    <HomeSection title="Stok lama" href="/stok?status=OLD" linkLabel="Lihat semua stok lama">
      {items.length ? (
        <div className="divide-y divide-border border-t border-border">
          {items.map((item) => (
            <OldStockItem
              key={item.sku}
              item={item}
              promotions={open.filter((promotion) =>
                promotion.items.some((promoted) => promoted.sku === item.sku),
              )}
            />
          ))}
        </div>
      ) : (
        <p className="py-2 text-muted">Tidak ada stok lama saat ini.</p>
      )}
    </HomeSection>
  );
}
