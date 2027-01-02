import { ConversationHeader } from "@/components/chat/conversation-header";
import { CustomerAccount } from "@/components/customers/customer-account";
import {
  PromotionConsentButton,
  PromotionConsentStatus,
} from "@/components/customers/promotion-consent";
import { PurchaseHistory } from "@/components/customers/purchase-history";
import { ChatIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatRupiah, formatShortDate } from "@/lib/format";
import type { Customer } from "@/lib/types";

const RECENT_ORDERS = 6;

export function CustomerDetails({ customer }: { customer: Customer }) {
  const { id, name, orders, traits, offers, consent } = customer;

  return (
    <>
      <ConversationHeader
        title={name}
        detail={
          orders.length
            ? `Pesanan terakhir ${formatShortDate(orders[0].orderedAt)}`
            : "Belum ada pesanan"
        }
        backHref="/pelanggan"
        backLabel="Kembali ke daftar pelanggan"
        action={
          <ButtonLink href={`/chat/${id}`}>
            <ChatIcon />
            Buka chat
          </ButtonLink>
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto bg-background">
        <div className="grid grid-cols-1 gap-4 p-4 lg:p-6 lg:pt-5">
          <Card>
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-emphasis font-semibold">Potongan untuk {name}</h3>
              <StatusBadge tone="danger" className="font-semibold">
                {customer.discountPercent}%
              </StatusBadge>
            </div>
          </Card>
          <Card
            title="Riwayat pembelian"
            action={
              orders.length > RECENT_ORDERS && (
                <ButtonLink href={`/pesanan?toko=${id}`} variant="ghost">
                  Lihat semua
                </ButtonLink>
              )
            }
          >
            <PurchaseHistory orders={orders.slice(0, RECENT_ORDERS)} />
          </Card>
          {traits.length > 0 && (
            <Card title="Karakteristik pelanggan">
              <dl className="grid grid-cols-1 gap-3 md:grid-cols-6 *:md:col-span-2 *:nth-4:md:col-span-3 *:nth-5:md:col-span-3">
                {traits.map(({ label, value, detail }) => (
                  <div key={label} className="grid content-start gap-2 rounded-2xl bg-tile/60 p-4">
                    <dt className="font-semibold text-link-strong">{label}</dt>
                    <dd className="text-emphasis font-semibold">{value}</dd>
                    <dd className="text-small text-foreground-soft">{detail}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          )}
          <Card>
            <CustomerAccount customer={customer} />
          </Card>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-emphasis font-semibold">Izin promosi</h2>
                <PromotionConsentStatus accepts={customer.acceptsPromotions} />
                <p className="text-small text-muted">
                  {consent
                    ? `${consent.source}, ${formatShortDate(consent.recordedAt)}`
                    : "Belum pernah diubah"}
                </p>
              </div>
              <PromotionConsentButton
                customerId={id}
                customerName={name}
                accepts={customer.acceptsPromotions}
              />
            </div>
          </Card>
          <Card title="Tawaran aktif">
            {offers.length ? (
              <ul className="grid gap-3">
                {offers.map((offer) => (
                  <li key={offer.sku} className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium">{offer.itemName}</p>
                      <p className="text-small text-muted">
                        Berlaku sampai {formatShortDate(offer.validUntil)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-semibold text-danger">Diskon {offer.discountPercent}%</p>
                      <p className="text-small text-muted">Jadi {formatRupiah(offer.offerPrice)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">Tidak ada tawaran aktif.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
