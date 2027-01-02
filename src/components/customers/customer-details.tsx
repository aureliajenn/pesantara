import Link from "next/link";
import { ConversationHeader } from "@/components/chat/conversation-header";
import { CustomerAccount } from "@/components/customers/customer-account";
import { PromotionConsentSwitch } from "@/components/customers/promotion-consent";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { formatDayAndMonth, formatDayInSentence, formatRupiah } from "@/lib/format";
import { describeLines } from "@/lib/order-lines";
import type { Customer } from "@/lib/types";

const RECENT_ORDERS = 5;

export function CustomerDetails({ customer }: { customer: Customer }) {
  const { id, name, orders, traits, offers } = customer;

  return (
    <>
      <ConversationHeader
        title={name}
        detail={`Potongan ${customer.discountPercent}%`}
        backHref="/pelanggan"
        backLabel="Kembali ke daftar pelanggan"
        action={<ButtonLink href={`/chat/${id}`}>Buka chat</ButtonLink>}
      />
      <div className="min-h-0 flex-1 overflow-y-auto bg-background">
        <div className="grid grid-cols-1 gap-4 p-4 lg:p-6">
          {traits.length > 0 && (
            <Card title="Karakteristik">
              <dl className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {traits.map(({ label, value, detail }) => (
                  <div key={label}>
                    <dt className="text-small text-muted">{label}</dt>
                    <dd className="text-emphasis font-semibold">{value}</dd>
                    <dd className="text-small text-muted">{detail}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          )}
          <Card
            title="Riwayat pembelian"
            flush
            action={
              orders.length > RECENT_ORDERS && (
                <ButtonLink href={`/pesanan?toko=${id}`} variant="ghost">
                  Lihat semua
                </ButtonLink>
              )
            }
          >
            {orders.length ? (
              <ul className="grid grid-cols-1 gap-0.5 p-2 pt-0">
                {orders.slice(0, RECENT_ORDERS).map((order) => (
                  <li key={order.orderNumber}>
                    <Link
                      href={`/pesanan?nomor=${order.orderNumber}`}
                      className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 rounded-xl px-3 py-2.5 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                    >
                      <span className="font-medium">{describeLines(order.lines)}</span>
                      <span className="text-right font-semibold">{formatRupiah(order.total)}</span>
                      <span className="text-small text-muted">
                        {order.orderNumber}, {formatDayInSentence(order.orderedAt)}
                      </span>
                      <span className="flex justify-end text-small">
                        <OrderStatusBadge status={order.shippingStatus} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 pb-4 text-muted lg:px-5">Belum ada pembelian.</p>
            )}
          </Card>
          <Card title="Tawaran aktif">
            {offers.length ? (
              <ul className="grid gap-3">
                {offers.map((offer) => (
                  <li key={offer.sku} className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium">{offer.itemName}</p>
                      <p className="text-small text-muted">
                        Berlaku sampai {formatDayAndMonth(offer.validUntil)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-semibold">Diskon {offer.discountPercent}%</p>
                      <p className="text-small text-muted">Jadi {formatRupiah(offer.offerPrice)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">Tidak ada tawaran aktif.</p>
            )}
          </Card>
          <Card title="Izin promosi">
            <PromotionConsentSwitch
              customerId={id}
              label={`${name} boleh dikirimi promosi`}
              accepts={customer.acceptsPromotions}
              consent={customer.consent}
            />
          </Card>
          <Card title="Akun web agen">
            <CustomerAccount customer={customer} />
          </Card>
        </div>
      </div>
    </>
  );
}
