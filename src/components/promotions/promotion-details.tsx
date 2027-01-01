"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  approvePromotion,
  declinePromotion,
  reopenPromotion,
  savePromotion,
} from "@/app/(sales)/promosi/actions";
import { ProcessSteps } from "@/components/chat/process-steps";
import { MessagePreview } from "@/components/promotions/message-preview";
import { PromotionForm } from "@/components/promotions/promotion-form";
import { PromotionStatusText } from "@/components/promotions/promotion-status";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { TextField } from "@/components/ui/text-field";
import { formatDayAndMonth, formatRupiah } from "@/lib/format";
import type { Promotion, PromotionProduct, PromotionShop } from "@/lib/types";

const REJECT_REASONS = ["Stok sudah dijanjikan", "Pelanggan baru saja memesan"];

const BLOCKED = {
  OPTED_OUT: "Toko ini tidak menerima promosi, jadi pesannya tidak bisa dikirim.",
  OUT_OF_STOCK: "Stok salah satu barangnya sudah habis. Ubah barangnya sebelum dikirim.",
};

const DELIVERY = {
  PENDING: "Sedang dikirim",
  SENT: "Terkirim, belum dibaca",
  READ: "Sudah dibaca",
  FAILED: "Belum sampai ke pelanggan",
};

type PromotionDetailsProps = {
  promotion: Promotion;
  shops: PromotionShop[];
  products: PromotionProduct[];
  validUntil: string;
  onClose: () => void;
};

export function PromotionDetails({
  promotion,
  shops,
  products,
  validUntil,
  onClose,
}: PromotionDetailsProps) {
  const { id, status, items, blockedReason } = promotion;
  const [mode, setMode] = useState<"view" | "edit" | "reject">("view");
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState<"CHANGED" | "FAILED" | null>(null);
  const [pending, startTransition] = useTransition();
  const proposed = status === "PROPOSED";
  const canSend = proposed || status === "SEND_FAILED";
  const rejecting = mode === "reject" && proposed;

  function run(action: () => Promise<boolean>) {
    setProblem(null);
    startTransition(async () => {
      try {
        if (await action()) setMode("view");
        else setProblem("CHANGED");
      } catch {
        setProblem("FAILED");
      }
    });
  }

  function changeMode(next: typeof mode) {
    setProblem(null);
    setMode(next);
  }

  function send() {
    run(() => approvePromotion({ id, expectedMessage: promotion.message }));
  }

  if (mode === "edit" && proposed) {
    return (
      <PromotionForm
        title="Ubah promosi"
        submitLabel="Simpan perubahan"
        shops={shops}
        products={products}
        promotion={promotion}
        initialItems={items}
        validUntil={validUntil}
        onSubmit={async (_, nextItems) => {
          const saved = await savePromotion({ id, items: nextItems });
          if (saved) setMode("view");
          return saved;
        }}
        onBack={() => setMode("view")}
        onClose={onClose}
      />
    );
  }

  const details = [
    { label: "Alasan", value: promotion.reason },
    {
      label: "Masa berlaku",
      value: promotion.validUntil
        ? `Sampai ${formatDayAndMonth(promotion.validUntil)}`
        : status === "REJECTED_BY_SALES"
          ? "Tidak berlaku"
          : "7 hari sejak dikirim",
    },
    ...(promotion.deliveryStatus
      ? [{ label: "Pengiriman", value: DELIVERY[promotion.deliveryStatus] }]
      : []),
    ...(promotion.answer ? [{ label: "Jawaban pelanggan", value: promotion.answer }] : []),
    ...(promotion.note ? [{ label: "Catatan", value: promotion.note }] : []),
  ];

  const footer = rejecting ? (
    <>
      <Button disabled={pending} onClick={() => changeMode("view")}>
        Kembali
      </Button>
      <Button
        variant="danger"
        loading={pending}
        disabled={!reason.trim()}
        onClick={() => run(() => declinePromotion({ id, reason }))}
      >
        Tolak usulan
      </Button>
    </>
  ) : proposed ? (
    <>
      <Button variant="danger" disabled={pending} onClick={() => changeMode("reject")}>
        Tolak
      </Button>
      <Button disabled={pending} onClick={() => changeMode("edit")}>
        Ubah
      </Button>
      <Button
        variant="primary"
        loading={pending}
        disabled={blockedReason !== null}
        onClick={send}
      >
        Setujui dan kirim
      </Button>
    </>
  ) : (
    <>
      <Link
        href={`/chat/${promotion.customerId}`}
        className="inline-flex min-h-11 items-center justify-center rounded-full px-4 font-medium ring-1 ring-border-strong ring-inset hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-9"
      >
        Buka chat
      </Link>
      {status === "REJECTED_BY_SALES" && (
        <Button loading={pending} onClick={() => run(() => reopenPromotion(id))}>
          Kembalikan ke usulan
        </Button>
      )}
      {status === "SEND_FAILED" && (
        <Button
          variant="primary"
          loading={pending}
          disabled={blockedReason !== null}
          onClick={send}
        >
          Kirim ulang
        </Button>
      )}
    </>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={proposed ? "Usulan promosi" : "Rincian promosi"}
      description={promotion.customerName}
      size="lg"
      footer={footer}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid grid-cols-1 content-start gap-5">
          {problem && (
            <Alert tone="danger">
              {problem === "CHANGED"
                ? "Promosi, stok, atau izin toko ini berubah. Periksa kembali."
                : "Permintaan gagal. Periksa koneksi, lalu coba lagi."}
            </Alert>
          )}
          {canSend && blockedReason && <Alert tone="warning">{BLOCKED[blockedReason]}</Alert>}
          {status === "SEND_FAILED" && (
            <Alert tone="danger">Pelanggan belum menerima pesan ini.</Alert>
          )}
          <PromotionStatusText status={status} />
          <ul aria-label="Barang" className="grid grid-cols-1 gap-3">
            {items.map((item) => (
              <li key={item.sku} className="flex items-baseline justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-semibold">{item.itemName}</p>
                  <p className="text-small text-muted">
                    {item.sku}, {item.onHand} buah, {item.daysInWarehouse} hari di gudang
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-semibold">Diskon {item.discountPercent}%</p>
                  <p className="text-small text-muted">
                    {formatRupiah(item.unitPrice)} jadi {formatRupiah(item.offerPrice)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-1 gap-3 border-t border-border pt-4">
            {details.map(({ label, value }) => (
              <div key={label} className="grid gap-x-4 md:grid-cols-[9rem_minmax(0,1fr)]">
                <dt className="text-muted">{label}</dt>
                <dd className="wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
          {rejecting && (
            <div className="grid grid-cols-1 gap-3 border-t border-border pt-4">
              <TextField
                label="Alasan menolak (wajib)"
                placeholder="Stok sudah dijanjikan ke pelanggan lain"
                maxLength={200}
                autoFocus
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
              <div role="group" aria-label="Alasan cepat" className="flex flex-wrap gap-2">
                {REJECT_REASONS.map((text) => (
                  <Button key={text} onClick={() => setReason(text)}>
                    {text}
                  </Button>
                ))}
              </div>
            </div>
          )}
          <details className="border-t border-border pt-2">
            <summary className="min-h-11 cursor-pointer content-center font-medium text-link focus-visible:outline-2 focus-visible:outline-primary lg:min-h-9">
              Lihat proses
            </summary>
            <div className="pt-3">
              <ProcessSteps steps={promotion.steps} />
            </div>
          </details>
        </div>
        <section aria-label="Pesan promosi" className="grid grid-cols-1 content-start gap-3">
          <h3 className="text-emphasis font-semibold">
            {canSend ? "Pratinjau pesan" : "Pesan promosi"}
          </h3>
          {promotion.sentWithReply ? (
            <p className="rounded-2xl bg-background p-4">
              Tawaran ini dikirim di dalam balasan pesanan, bukan sebagai pesan tersendiri.
            </p>
          ) : (
            <MessagePreview text={promotion.message} />
          )}
        </section>
      </div>
    </Modal>
  );
}
