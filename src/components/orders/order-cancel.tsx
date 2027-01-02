"use client";

import { useState, useTransition } from "react";
import { cancelApprovedOrder } from "@/app/(sales)/pesanan/actions";
import { useNotice } from "@/components/layout/notice";
import { NotifyCustomer } from "@/components/orders/notify-customer";
import { OrderPopup, OrderSection } from "@/components/orders/order-popup";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { cancelledOrderMessage } from "@/lib/order-messages";
import type { Order } from "@/lib/types";

const REASONS = ["Pelanggan batal lewat telepon", "Barang tidak bisa disiapkan"];

type OrderCancelProps = { order: Order; onBack: () => void; onClose: () => void };

export function OrderCancel({ order, onBack, onClose }: OrderCancelProps) {
  const { orderNumber } = order;
  const { showNotice } = useNotice();
  const [reason, setReason] = useState("");
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [problem, setProblem] = useState<"CHANGED" | "FAILED" | null>(null);
  const [pending, startTransition] = useTransition();

  function cancel() {
    setProblem(null);
    startTransition(async () => {
      try {
        if (await cancelApprovedOrder({ orderNumber, reason, notifyCustomer })) {
          onBack();
          const sent = notifyCustomer ? " dan pesan terkirim" : "";
          showNotice(`Pesanan ${orderNumber} dibatalkan${sent}.`);
        } else setProblem("CHANGED");
      } catch {
        setProblem("FAILED");
      }
    });
  }

  return (
    <OrderPopup
      order={order}
      onClose={onClose}
      footer={
        <>
          <Button disabled={pending} onClick={onBack}>
            Kembali
          </Button>
          <Button variant="danger" loading={pending} disabled={!reason.trim()} onClick={cancel}>
            Batalkan pesanan
          </Button>
        </>
      }
    >
      <OrderSection title="Batalkan pesanan">
        {problem && (
          <Alert tone="danger">
            {problem === "CHANGED"
              ? "Status pesanan sudah berubah. Periksa kembali."
              : "Permintaan gagal. Periksa koneksi, lalu coba lagi."}
          </Alert>
        )}
        <TextField
          label="Alasan membatalkan (wajib)"
          placeholder="Pelanggan batal lewat telepon"
          maxLength={200}
          autoFocus
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
        <div role="group" aria-label="Alasan cepat" className="flex flex-wrap gap-2">
          {REASONS.map((text) => (
            <Button key={text} onClick={() => setReason(text)}>
              {text}
            </Button>
          ))}
        </div>
        <NotifyCustomer
          checked={notifyCustomer}
          onCheckedChange={setNotifyCustomer}
          message={cancelledOrderMessage(orderNumber)}
        />
      </OrderSection>
    </OrderPopup>
  );
}
