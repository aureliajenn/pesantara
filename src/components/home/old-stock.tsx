import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import type { Promotion, StockItem } from "@/lib/types";

const OPEN_STATUSES: Promotion["status"][] = ["PROPOSED", "SENT", "SEND_FAILED", "ACCEPTED"];

type OldStockProps = { items: StockItem[]; promotions: Promotion[] };

export function OldStock({ items, promotions }: OldStockProps) {
  return (
    <Card
      title="Stok lama"
      flush
      action={
        <ButtonLink href="/stok?status=OLD" variant="ghost" aria-label="Lihat semua stok lama">
          Lihat semua
        </ButtonLink>
      }
    >
      {items.length ? (
        <ul className="grid grid-cols-1 px-4 lg:px-5">
          {items.map(({ sku, name, oldFreeStock, daysInWarehouse }) => {
            const open = promotions.filter(
              (promotion) =>
                OPEN_STATUSES.includes(promotion.status) &&
                promotion.items.some((item) => item.sku === sku),
            ).length;
            return (
              <li
                key={sku}
                className="flex items-center justify-between gap-4 border-t border-border py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium">{name}</p>
                  <p className="text-small text-muted">
                    {oldFreeStock} buah, {daysInWarehouse} hari di gudang
                  </p>
                  <p className="text-small text-muted">
                    {open ? `${open} promosi` : "Belum dipromosikan"}
                  </p>
                </div>
                {open ? (
                  <ButtonLink
                    href={`/promosi?barang=${sku}`}
                    aria-label={`Lihat promosi ${name}`}
                  >
                    Lihat promosi
                  </ButtonLink>
                ) : (
                  <ButtonLink
                    href={`/promosi?barang=${sku}&buat=baru`}
                    aria-label={`Buat promosi ${name}`}
                  >
                    Buat promosi
                  </ButtonLink>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-4 pb-4 text-muted lg:px-5">Tidak ada stok lama saat ini.</p>
      )}
    </Card>
  );
}
