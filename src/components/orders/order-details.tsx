"use client";

import { useState, useTransition } from "react";
import { previewApprovedOrder, updateShipping } from "@/app/(sales)/pesanan/actions";
import { useNotice } from "@/components/layout/notice";
import { CsvExport } from "@/components/orders/csv-export";
import { OrderCancel } from "@/components/orders/order-cancel";
import { OrderChange } from "@/components/orders/order-change";
import { OrderPopup, OrderSection } from "@/components/orders/order-popup";
import { ShippingProgress } from "@/components/orders/shipping-progress";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { formatClock, formatDayAndShortMonth } from "@/lib/format";
import { SHIPPING_LABEL } from "@/lib/order-status";
import type { ItemOption, Order } from "@/lib/types";

type OrderDetailsProps = { order: Order; onClose: () => void };

export function OrderDetails({ order, onClose }: OrderDetailsProps) {
  const [mode, setMode] = useState<"view" | "cancel" | "export">("view");
  const [itemOptions, setItemOptions] = useState<ItemOption[] | null>(null);
  const [problem, setProblem] = useState<"CHANGED" | "FAILED" | null>(null);
  const [pending, startTransition] = useTransition();
  const { showNotice, hideNotice } = useNotice();
  const { orderNumber, shippingStatus } = order;

  function run(action: () => Promise<boolean>) {
    setProblem(null);
    startTransition(async () => {
      try {
        if (!(await action())) setProblem("CHANGED");
      } catch {
        setProblem("FAILED");
      }
    });
  }

  function move(status: "PREPARING" | "SHIPPED" | "RECEIVED") {
    run(async () => {
      const moved = await updateShipping({ orderNumber, status });
      if (moved) showNotice(`Pesanan ${orderNumber}: ${SHIPPING_LABEL[status].toLowerCase()}.`);
      return moved;
    });
  }

  function startChange() {
    hideNotice();
    run(async () => {
      const preview = await previewApprovedOrder({ orderNumber, lines: order.lines });
      if (preview) setItemOptions(preview.itemOptions);
      return preview !== null;
    });
  }

  function openMode(next: typeof mode) {
    setProblem(null);
    hideNotice();
    setMode(next);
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
  if (mode === "cancel") {
    return <OrderCancel order={order} onBack={() => openMode("view")} onClose={onClose} />;
  }
  if (mode === "export") {
    return (
      <CsvExport
        orders={[order]}
        name={orderNumber}
        backLabel="Kembali"
        onBack={() => openMode("view")}
        onClose={onClose}
      />
    );
  }

  return (
    <OrderPopup
      order={order}
      onClose={onClose}
      footer={
        <>
          {shippingStatus === "PREPARING" && (
            <>
              <Button variant="danger" disabled={pending} onClick={() => openMode("cancel")}>
                Batalkan pesanan
              </Button>
              <Button disabled={pending} onClick={startChange}>
                Ubah pesanan
              </Button>
            </>
          )}
          <ButtonLink href={`/chat/${order.customerId}`}>Lihat di chat</ButtonLink>
          <Button onClick={() => openMode("export")}>Ekspor CSV</Button>
        </>
      }
    >
      {problem && (
        <Alert tone="danger">
          {problem === "CHANGED"
            ? "Status pesanan sudah berubah. Periksa kembali."
            : "Permintaan gagal. Periksa koneksi, lalu coba lagi."}
        </Alert>
      )}
      <OrderSection title="Pengiriman">
        {shippingStatus === "CANCELLED" ? (
          <p>Pesanan dibatalkan</p>
        ) : (
          <ShippingProgress order={order} />
        )}
        {shippingStatus === "PREPARING" && (
          <Button className="w-fit" disabled={pending} onClick={() => move("SHIPPED")}>
            Tandai dikirim
          </Button>
        )}
        {shippingStatus === "SHIPPED" && (
          <div className="flex flex-wrap gap-2">
            <Button disabled={pending} onClick={() => move("PREPARING")}>
              Belum dikirim
            </Button>
            <Button disabled={pending} onClick={() => move("RECEIVED")}>
              Tandai diterima
            </Button>
          </div>
        )}
      </OrderSection>
      {order.note && (
        <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-3">
          <dt className="text-muted">Catatan</dt>
          <dd className="font-medium wrap-anywhere">{order.note}</dd>
        </dl>
      )}
      <p className="rounded-xl bg-background p-4">
        {shippingStatus === "CANCELLED"
          ? `Dibatalkan. Alasan: ${order.cancelReason?.replace(/\.$/, "")}.`
          : `Disetujui oleh ${order.approvedBy}, ${formatDayAndShortMonth(order.orderedAt)} ${formatClock(order.orderedAt)}.`}
      </p>
    </OrderPopup>
  );
}
