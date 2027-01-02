import { HomeSection } from "@/components/home/home-section";
import { OrderIcon } from "@/components/icons";
import { IconRow } from "@/components/ui/icon-row";
import { formatRupiah } from "@/lib/format";
import type { Order } from "@/lib/types";

export function RecentOrders({ orders }: { orders: Order[] }) {
  return (
    <HomeSection title="Pesanan terakhir" href="/pesanan" linkLabel="Lihat semua pesanan">
      <div className="flex-1 rounded-panel bg-surface p-2 shadow-panel">
        {orders.length ? (
          <ul className="grid grid-cols-1 gap-0.5">
            {orders.map(({ orderNumber, customerName, total }) => (
              <li key={orderNumber}>
                <IconRow
                  href={`/pesanan?nomor=${orderNumber}`}
                  Icon={OrderIcon}
                  label={orderNumber}
                  trailing={
                    <span className="shrink-0 rounded-full bg-neutral-soft px-3 py-1 text-small font-semibold">
                      {formatRupiah(total)}
                    </span>
                  }
                >
                  {customerName}
                </IconRow>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-3 text-muted">Pesanan muncul di sini setelah disetujui di Chat.</p>
        )}
      </div>
    </HomeSection>
  );
}
