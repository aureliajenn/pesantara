"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { approve } from "@/app/(sales)/chat/actions";
import { AmountRow } from "@/components/chat/amount-row";
import { CardHeading } from "@/components/chat/card-heading";
import { CardStatus } from "@/components/chat/card-status";
import { DraftActions } from "@/components/chat/draft-actions";
import { OrderEditForm } from "@/components/chat/order-edit-form";
import { CheckIcon, PromotionIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { StatusBadge } from "@/components/ui/status-badge";
import { Switch } from "@/components/ui/switch";
import { formatDate, formatRupiah } from "@/lib/format";
import type { OrderCard as OrderCardData, OrderCardLine, OrderCardOffer, StockWarning } from "@/lib/types";

type OrderCardProps = {
  card: OrderCardData;
  customerId: string;
  customerName: string;
  discountPercent: number;
};

function warningText(warning: StockWarning) {
  switch (warning.type) {
    case "OUT_OF_STOCK":
      return `Stok habis. Pelanggan meminta ${warning.requested}. Ganti atau hapus barang ini.`;
    case "LOW_STOCK":
      return `Hanya tersedia ${warning.available} dari ${warning.requested} yang diminta pelanggan.`;
    case "SHARED_STOCK":
      return `${warning.customerName} juga menunggu ${warning.quantity} buah barang ini. Kalau pesanannya disetujui, stok tersisa ${warning.remaining}.`;
  }
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-baseline gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium wrap-anywhere">{children}</dd>
    </div>
  );
}

function LineItem({ line }: { line: OrderCardLine }) {
  return (
    <li className="grid gap-2 border-t border-border pt-4">
      <div className="flex items-baseline justify-between gap-4 text-emphasis font-semibold">
        <h4 className="min-w-0">
          {line.quantity > 0 && `${line.quantity} × `}
          {line.itemName}
        </h4>
        <span className="shrink-0">{formatRupiah(line.amount)}</span>
      </div>
      <dl className="grid gap-1">
        <Detail label="Kode">{line.sku}</Detail>
        <Detail label="Harga">{formatRupiah(line.unitPrice)}/buah</Detail>
        <Detail label="Stok tersedia">{line.freeStock} buah</Detail>
        {line.customerWords && (
          <Detail label="Pesan pelanggan">
            <span className="rounded bg-primary/15 box-decoration-clone px-1">
              {line.customerWords}
            </span>
          </Detail>
        )}
        {line.learnedTerm && (
          <Detail label="Istilah tersimpan">
            <Link
              href={`/pengaturan?cari=${encodeURIComponent(line.learnedTerm)}`}
              className="rounded text-link underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
            >
              {line.learnedTerm}
            </Link>
          </Detail>
        )}
      </dl>
      {line.offerDiscount && (
        <dl>
          <AmountRow
            label={`Diskon tawaran ${line.offerDiscount.percent}%`}
            amount={-line.offerDiscount.amount}
          />
        </dl>
      )}
      {line.warnings.map((warning) => (
        <Alert key={warningText(warning)} tone="warning">
          {warningText(warning)}
        </Alert>
      ))}
    </li>
  );
}

function OfferItem({ offer }: { offer: OrderCardOffer }) {
  return (
    <li className="grid gap-3 rounded-xl bg-surface p-3 shadow-panel lg:px-4">
      <div className="flex items-start justify-between gap-3">
        <h5 className="text-emphasis font-semibold">{offer.itemName}</h5>
        <StatusBadge tone="danger" className="shrink-0">
          Diskon {offer.discountPercent}%
        </StatusBadge>
      </div>
      <dl className="grid gap-1">
        <Detail label="Alasan">{offer.reason}</Detail>
        <Detail label="Lama di gudang">{offer.daysInWarehouse} hari</Detail>
        <Detail label="Berlaku sampai">{formatDate(offer.validUntil)}</Detail>
      </dl>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-t border-border pt-3">
        <span className="text-small text-muted">Harga per buah</span>
        <span className="flex items-baseline gap-2">
          <s className="text-small text-muted">
            <span className="sr-only">Harga awal </span>
            {formatRupiah(offer.unitPrice)}
          </s>
          <span className="text-heading font-bold">{formatRupiah(offer.offerPrice)}</span>
        </span>
      </div>
    </li>
  );
}

export function OrderCard({ card, customerId, customerName, discountPercent }: OrderCardProps) {
  const [rememberTerm, setRememberTerm] = useState(false);
  const [editing, setEditing] = useState(false);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const { offers, termToRemember } = card;

  function closeEdit() {
    flushSync(() => setEditing(false));
    editButtonRef.current?.focus();
  }

  if (editing) {
    return (
      <OrderEditForm
        card={card}
        customerId={customerId}
        customerName={customerName}
        discountPercent={discountPercent}
        onClose={closeEdit}
      />
    );
  }

  return (
    <section
      aria-label="Draf pesanan"
      className="mt-2 overflow-clip rounded-panel border border-border-strong bg-surface shadow-sm"
    >
      <CardStatus icon={<CheckIcon className="text-success" />}>Draf siap dicek</CardStatus>
      <div className="grid grid-cols-1 gap-5 p-4 lg:p-5">
        <div className="grid grid-cols-1 gap-4">
          <CardHeading title="Rincian pesanan" customerId={customerId} label="ORDER" />
          {card.fromPromotion && (
            <StatusBadge tone="info" icon={<PromotionIcon />}>
              Dari promosi
            </StatusBadge>
          )}
          <ul className="grid grid-cols-1 gap-4">
            {card.lines.map((line) => (
              <LineItem key={line.id} line={line} />
            ))}
          </ul>
          {card.note && (
            <dl>
              <Detail label="Catatan">{card.note}</Detail>
            </dl>
          )}
          <dl className="grid gap-2 border-t border-border pt-4">
            <AmountRow label="Subtotal" amount={card.subtotal} />
            <AmountRow
              label={`Potongan ${customerName} ${discountPercent}%`}
              amount={-card.discountAmount}
            />
            <AmountRow label="Total" amount={card.total} className="text-heading font-bold" />
          </dl>
        </div>
        {offers.length > 0 && (
          <div className="grid grid-cols-1 gap-2 rounded-2xl bg-background p-2 lg:p-4">
            <h4 className="px-1 text-emphasis font-semibold">Tawaran stok lama</h4>
            <ul className="grid grid-cols-1 gap-2">
              {offers.map((offer) => (
                <OfferItem key={offer.sku} offer={offer} />
              ))}
            </ul>
          </div>
        )}
        {termToRemember && (
          <Switch
            label={`Ingat “${termToRemember.term}” sebagai sebutan ${customerName} untuk ${termToRemember.productName}`}
            checked={rememberTerm}
            onChange={(event) => setRememberTerm(event.target.checked)}
          />
        )}
      </div>
      <DraftActions
        customerId={customerId}
        primary={{
          label: `Setujui pesanan, ${formatRupiah(card.total)}`,
          disabled: card.lines.some((line) => line.quantity < 1),
          onClick: () => approve({ customerId, revision: card.revision, rememberTerm }),
        }}
        edit={{ label: "Ubah pesanan", onClick: () => setEditing(true) }}
        editButtonRef={editButtonRef}
        notePlaceholder="Dia minta yang queen, bukan king"
      />
    </section>
  );
}
