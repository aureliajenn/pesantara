"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  cancelApprovedOrder,
  previewApprovedOrder,
  updateShipping,
} from "@/app/(sales)/pesanan/actions";
import { AmountRow } from "@/components/chat/amount-row";
import { CHANNEL } from "@/components/chat/request-labels";
import { OrderChange } from "@/components/orders/order-change";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { ShippingProgress } from "@/components/orders/shipping-progress";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";
import { TextField } from "@/components/ui/text-field";
import { formatChatDay, formatClock, formatRupiah } from "@/lib/format";
import { cancelledOrderMessage } from "@/lib/order-messages";
import type { ItemOption, Order } from "@/lib/types";

const CANCEL_REASONS = ["Pelanggan batal lewat telepon", "Barang rusak"];

type OrderDetailsProps = { order: Order; onClose: () => void };

export function OrderDetails({ order, onClose }: OrderDetailsProps) {
  const [cancelling, setCancelling] = useState(false);
  const [itemOptions, setItemOptions] = useState<ItemOption[] | null>(null);
  const [reason, setReason] = useState("");
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [problem, setProblem] = useState<"CHANGED" | "FAILED" | null>(null);
  const [pending, startTransition] = useTransition();
  const { orderNumber, shippingStatus } = order;
  const preparing = shippingStatus === "PREPARING";

  function run(action: () => Promise<boolean>) {
    setProblem(null);
    startTransition(async () => {
      try {
        if (await action()) setCancelling(false);
        else setProblem("CHANGED");
      } catch {
        setProblem("FAILED");
      }
    });
  }

  function move(status: "PREPARING" | "SHIPPED" | "RECEIVED") {
    run(() => updateShipping({ orderNumber, status }));
  }

  function startChange() {
    run(async () => {
      const preview = await previewApprovedOrder({ orderNumber, lines: order.lines });
      if (preview) setItemOptions(preview.itemOptions);
      return preview !== null;
    });
  }

  if (itemOptions) {
    return (
      <OrderChange
        order={order}
        initialOptions={itemOptions}
        onBack={() => setItemOptions(null)}
        onClose={onClose}
      />
    );
  }

  const footer = cancelling ? (
    <>
      <Button disabled={pending} onClick={() => setCancelling(false)}>
        Kembali
      </Button>
      <Button
        variant="danger"
        loading={pending}
        disabled={!reason.trim()}
        onClick={() => run(() => cancelApprovedOrder({ orderNumber, reason, notifyCustomer }))}
      >
        Batalkan pesanan
      </Button>
    </>
  ) : (
    <>
      {preparing && (
        <Button
          variant="danger"
          disabled={pending}
          onClick={() => {
            setProblem(null);
            setCancelling(true);
          }}
        >
          Batalkan pesanan
        </Button>
      )}
      {preparing && (
        <Button disabled={pending} onClick={startChange}>
          Ubah pesanan
        </Button>
      )}
      <Link
        href={`/chat/${order.customerId}`}
        className="inline-flex min-h-11 items-center justify-center rounded-full px-4 font-medium ring-1 ring-border-strong ring-inset hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-9"
      >
        Buka chat
      </Link>
      {preparing && (
        <Button variant="primary" loading={pending} onClick={() => move("SHIPPED")}>
          Tandai dikirim
        </Button>
      )}
      {shippingStatus === "SHIPPED" && (
        <>
          <Button disabled={pending} onClick={() => move("PREPARING")}>
            Belum dikirim
          </Button>
          <Button variant="primary" loading={pending} onClick={() => move("RECEIVED")}>
            Tandai diterima
          </Button>
        </>
      )}
    </>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={cancelling ? `Batalkan pesanan ${orderNumber}` : `Pesanan ${orderNumber}`}
      description={order.customerName}
      footer={footer}
    >
      <div className="grid grid-cols-1 gap-5">
        {problem && (
          <Alert tone="danger">
            {problem === "CHANGED"
              ? "Status pesanan sudah berubah. Periksa kembali."
              : "Permintaan gagal. Periksa koneksi, lalu coba lagi."}
          </Alert>
        )}
        {cancelling ? (
          <>
            <TextField
              label="Alasan membatalkan (wajib)"
              placeholder="Pelanggan batal lewat telepon"
              maxLength={200}
              autoFocus
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
            <div role="group" aria-label="Alasan cepat" className="flex flex-wrap gap-2">
              {CANCEL_REASONS.map((text) => (
                <Button key={text} onClick={() => setReason(text)}>
                  {text}
                </Button>
              ))}
            </div>
            <Switch
              label="Kirim pesan ke pelanggan"
              checked={notifyCustomer}
              onChange={(event) => setNotifyCustomer(event.target.checked)}
            />
            {notifyCustomer && (
              <p className="rounded-xl bg-background p-4">{cancelledOrderMessage(orderNumber)}</p>
            )}
          </>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                {
                  label: "Waktu",
                  value: `${formatChatDay(order.orderedAt)}, ${formatClock(order.orderedAt)}`,
                },
                { label: "Asal chat", value: CHANNEL[order.channel] },
                { label: "Disetujui oleh", value: order.approvedBy },
              ].map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-small text-muted">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
              <div>
                <dt className="text-small text-muted">Status</dt>
                <dd>
                  <OrderStatusBadge status={shippingStatus} />
                </dd>
              </div>
            </dl>
            <ul className="grid grid-cols-1 gap-3 border-t border-border pt-4">
              {order.lines.map((line) => (
                <li key={line.sku} className="flex items-baseline justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {line.quantity} × {line.itemName}
                    </p>
                    <p className="text-small text-muted">
                      {line.sku}, {formatRupiah(line.unitPrice)}/buah
                      {line.offerDiscount > 0 &&
                        `, diskon tawaran ${formatRupiah(line.offerDiscount)}`}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold">{formatRupiah(line.amount)}</span>
                </li>
              ))}
            </ul>
            <dl className="grid gap-2 border-t border-border pt-4">
              <AmountRow label="Subtotal" amount={order.subtotal} />
              <AmountRow
                label={`Potongan ${order.customerName} ${order.discountPercent}%`}
                amount={-order.discountAmount}
              />
              <AmountRow label="Total" amount={order.total} className="text-heading font-bold" />
            </dl>
            {order.note && (
              <p className="rounded-xl bg-background p-4">
                <span className="font-semibold">Catatan:</span> {order.note}
              </p>
            )}
            <section aria-label="Pengiriman" className="border-t border-border pt-4">
              <h3 className="mb-3 text-emphasis font-semibold">Pengiriman</h3>
              {shippingStatus === "CANCELLED" ? (
                <p>Dibatalkan. Alasan: {order.cancelReason}</p>
              ) : (
                <ShippingProgress order={order} />
              )}
            </section>
          </>
        )}
      </div>
    </Modal>
  );
}
