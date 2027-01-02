import {
  PromotionConsentButton,
  PromotionConsentStatus,
} from "@/components/customers/promotion-consent";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/states";
import { formatShortDate } from "@/lib/format";
import type { ShopConsent } from "@/lib/types";

export function ConsentSettings({ consents }: { consents: ShopConsent[] }) {
  if (!consents.length) {
    return <EmptyState title="Belum ada toko" description="Tambahkan toko di menu Pelanggan." />;
  }

  return (
    <section className="grid grid-cols-1 gap-3">
      <h2 className="pt-3 text-emphasis font-semibold">Izin promosi per toko</h2>
      <DataTable
        label="Izin promosi per toko"
        rows={consents}
        rowKey={({ customerId }) => customerId}
        columns={[
          {
            key: "shop",
            header: "Toko",
            width: "26%",
            cell: ({ customerName }) => <span className="font-semibold">{customerName}</span>,
          },
          {
            key: "consent",
            header: "Izin promosi",
            width: "30%",
            cell: ({ accepts }) => <PromotionConsentStatus accepts={accepts} />,
          },
          {
            key: "recorded",
            header: "Dicatat",
            width: "22%",
            cell: ({ consent }) =>
              consent ? (
                <>
                  <span className="block">{formatShortDate(consent.recordedAt)}</span>
                  <span className="text-small text-muted">{consent.source}</span>
                </>
              ) : (
                <span className="text-muted">Belum pernah diubah</span>
              ),
          },
          {
            key: "action",
            header: "Aksi",
            actions: true,
            cell: (shop) => <PromotionConsentButton {...shop} />,
          },
        ]}
      />
    </section>
  );
}
