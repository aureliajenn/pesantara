"use client";

import { useState, useTransition } from "react";
import {
  approvePromotion,
  declinePromotion,
  reopenPromotion,
  savePromotion,
} from "@/app/(sales)/promosi/actions";
import { ProcessSteps } from "@/components/chat/process-steps";
import { useNotice } from "@/components/layout/notice";
import { MessagePreview } from "@/components/promotions/message-preview";
import { PromotionDelivery } from "@/components/promotions/promotion-delivery";
import { PromotionForm } from "@/components/promotions/promotion-form";
import { PromotionItems } from "@/components/promotions/promotion-items";
import { PromotionStatusPill } from "@/components/promotions/promotion-status";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { DetailList } from "@/components/ui/detail-list";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/states";
import { TextField } from "@/components/ui/text-field";
import { formatDayAndMonth, formatRupiah } from "@/lib/format";
import type { Promotion, PromotionItem, PromotionProduct, PromotionShop } from "@/lib/types";

const REJECT_REASONS = ["Stok sudah dijanjikan", "Pelanggan baru saja memesan"];

function describeItem(item: PromotionItem) {
  return [
    { label: "Barang", value: `${item.itemName} (${item.sku})` },
    { label: "Harga satuan", value: formatRupiah(item.unitPrice) },
    { label: "Diskon", value: `${item.discountPercent}%, jadi ${formatRupiah(item.offerPrice)}` },
    {
      label: "Stok di gudang",
      value: `${item.onHand} buah, mengendap ${item.daysInWarehouse} hari`,
    },
  ];
}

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
  const { id, status, items, blockedReason, customerName, deliveryStatus } = promotion;
  const { showNotice } = useNotice();
  const [mode, setMode] = useState<"view" | "edit" | "reject">("view");
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState<"CHANGED" | "FAILED" | null>(null);
  const [pending, startTransition] = useTransition();
  const shop = shops.find((other) => other.id === promotion.customerId);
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

  function reject() {
    run(async () => {
      const rejected = await declinePromotion({ id, reason });
      if (rejected) {
        showNotice(`Usulan untuk ${customerName} ditolak. Tidak ada pesan yang dikirim.`);
        onClose();
      }
      return rejected;
    });
  }

  const facts = [
    { label: "Alasan", value: promotion.reason },
    ...(shop && proposed
      ? [
          {
            label: "Izin promosi",
            value: shop.acceptsPromotions ? "Bersedia menerima promosi" : "Tidak menerima promosi",
          },
        ]
      : []),
    {
      label: "Masa berlaku",
      value: promotion.validUntil
        ? `Sampai ${formatDayAndMonth(promotion.validUntil)}`
        : status === "REJECTED_BY_SALES"
          ? "Tidak berlaku"
          : "7 hari sejak dikirim",
    },
    ...(promotion.note ? [{ label: "Catatan", value: promotion.note }] : []),
    ...(promotion.answer ? [{ label: "Jawaban pelanggan", value: promotion.answer }] : []),
  ];

  if (mode === "edit" && proposed) {
    return (
      <PromotionForm
        title="Usulan promosi"
        aside={<PromotionStatusPill status={status} />}
        details={facts}
        submitLabel="Simpan perubahan"
        shops={shops}
        products={products}
        promotion={promotion}
        initialItems={items}
        validUntil={validUntil}
        onSubmit={async ({ items: nextItems }) => {
          const saved = await savePromotion({ id, items: nextItems });
          if (saved) setMode("view");
          return saved ? null : "CHANGED";
        }}
        onBack={() => setMode("view")}
        onClose={onClose}
      />
    );
  }

  if (proposed && blockedReason === "OUT_OF_STOCK") {
    return (
      <Modal
        open
        onClose={onClose}
        title="Usulan promosi"
        description={customerName}
        aside={<PromotionStatusPill status={status} />}
        size="lg"
      >
        <EmptyState
          title="Pesan tidak bisa dibuat"
          description="Stok bebas salah satu barangnya sudah habis, jadi promosinya tidak bisa dikirim."
          className="px-0! py-0!"
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink href="/stok">Lihat stok</ButtonLink>
              <Button variant="primary" onClick={() => changeMode("edit")}>
                Ganti barang
              </Button>
            </div>
          }
        />
      </Modal>
    );
  }

  const footer = rejecting ? (
    <>
      <Button disabled={pending} onClick={() => changeMode("view")}>
        Batal
      </Button>
      <Button variant="danger" loading={pending} disabled={!reason.trim()} onClick={reject}>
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
      <Button variant="primary" loading={pending} disabled={blockedReason !== null} onClick={send}>
        Setujui dan kirim
      </Button>
    </>
  ) : (
    <>
      {promotion.sentAt && (
        <ButtonLink href={`/chat/${promotion.customerId}`}>Lihat di chat</ButtonLink>
      )}
      {status === "REJECTED_BY_SALES" && (
        <Button loading={pending} onClick={() => run(() => reopenPromotion(id))}>
          Kembalikan ke usulan
        </Button>
      )}
    </>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={proposed ? "Usulan promosi" : "Rincian promosi"}
      description={customerName}
      aside={<PromotionStatusPill status={status} />}
      size="lg"
      footer={footer}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="grid grid-cols-1 content-start gap-5">
          {problem && (
            <Alert tone="danger">
              {problem === "CHANGED"
                ? "Promosi, stok, atau izin toko ini berubah. Periksa kembali."
                : "Permintaan gagal. Periksa koneksi, lalu coba lagi."}
            </Alert>
          )}
          {items.length > 1 && <PromotionItems items={items} />}
          <DetailList items={[...(items.length > 1 ? [] : describeItem(items[0])), ...facts]} />
          <details className="border-t border-border pt-2">
            <summary className="flex min-h-11 w-fit cursor-pointer items-center font-medium text-link focus-visible:outline-2 focus-visible:outline-primary lg:min-h-9">
              Lihat proses
            </summary>
            <div className="pt-3">
              <ProcessSteps steps={promotion.steps} />
            </div>
          </details>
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
        </div>
        <section
          aria-label="Pesan promosi"
          className="grid grid-cols-1 content-start gap-4 max-md:order-first"
        >
          <h3 className="text-small font-semibold text-muted">
            {proposed ? "Pratinjau pesan" : "Pesan promosi"}
          </h3>
          {promotion.sentWithReply ? (
            <p className="rounded-2xl bg-background p-4">
              Tawaran ini dikirim di dalam balasan pesanan, bukan sebagai pesan promosi tersendiri.
            </p>
          ) : (
            <MessagePreview
              text={promotion.message}
              sentAt={promotion.sentAt}
              deliveryStatus={deliveryStatus}
              answer={promotion.answer}
            />
          )}
          {canSend && blockedReason === "OPTED_OUT" && (
            <Alert
              tone="warning"
              title="Pelanggan tidak menerima promosi"
              showIcon={false}
              action={
                <ButtonLink href={`/pelanggan/${promotion.customerId}`}>Lihat izin</ButtonLink>
              }
            >
              Pesan promosi tidak bisa dikirim ke toko ini.
            </Alert>
          )}
          {canSend && blockedReason === "OUT_OF_STOCK" && (
            <Alert
              tone="warning"
              title="Pesan tidak bisa dibuat"
              action={<ButtonLink href="/stok">Lihat stok</ButtonLink>}
            >
              Stok bebas salah satu barangnya sudah habis, jadi promosinya tidak bisa dikirim.
            </Alert>
          )}
          {!promotion.sentWithReply && deliveryStatus && deliveryStatus !== "FAILED" && (
            <PromotionDelivery status={deliveryStatus} />
          )}
          {status === "SEND_FAILED" && (
            <Alert
              tone="danger"
              title="Gagal dikirim"
              showIcon={false}
              action={
                <Button loading={pending} disabled={blockedReason !== null} onClick={send}>
                  Kirim ulang
                </Button>
              }
            >
              Pesan ini belum sampai. Pelanggan belum menerima apa pun.
            </Alert>
          )}
        </section>
      </div>
    </Modal>
  );
}
