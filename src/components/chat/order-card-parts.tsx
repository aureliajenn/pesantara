import Link from "next/link";
import type { ReactNode } from "react";
import { AmountRow } from "@/components/chat/amount-row";
import { Alert } from "@/components/ui/alert";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatRupiah, formatShortDate } from "@/lib/format";
import type { OrderCard, OrderCardLine, OrderCardOffer, StockWarning } from "@/lib/types";

// Parts shared by the order card and its edit form. "children" holds the edit fields.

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

export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-baseline gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium wrap-anywhere">{children}</dd>
    </div>
  );
}

export function LineItem({ line, children }: { line: OrderCardLine; children?: ReactNode }) {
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
            <span className="rounded bg-bubble box-decoration-clone px-1">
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
      {children}
    </li>
  );
}

export function OfferItem({ offer, children }: { offer: OrderCardOffer; children?: ReactNode }) {
  return (
    <li className="grid gap-3 rounded-xl bg-surface p-3 shadow-panel lg:px-4">
      <div className="flex items-start justify-between gap-3">
        <h5 className="text-emphasis font-semibold">{offer.itemName}</h5>
        <StatusBadge tone="danger" className="shrink-0">
          Diskon {offer.discountPercent}%
        </StatusBadge>
      </div>
      <dl className="grid gap-1 [&_dd]:font-normal">
        <Detail label="Alasan">{offer.reason}</Detail>
        <Detail label="Lama di gudang">{offer.daysInWarehouse} hari</Detail>
        <Detail label="Berlaku sampai">{formatShortDate(offer.validUntil)}</Detail>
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
      {children}
    </li>
  );
}

export function OfferList({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-2 rounded-2xl bg-background p-2 lg:p-4">
      <h4 className="px-1 text-small font-semibold text-muted">Tawaran stok lama</h4>
      <ul className="grid grid-cols-1 gap-2">{children}</ul>
    </div>
  );
}

type OrderTotalsProps = {
  card: Pick<OrderCard, "subtotal" | "discountAmount" | "total">;
  customerName: string;
  discountPercent: number;
  busy?: boolean;
};

export function OrderTotals({ card, customerName, discountPercent, busy }: OrderTotalsProps) {
  return (
    <dl
      aria-busy={busy}
      className={`grid gap-2 border-t border-border pt-4 ${busy ? "opacity-50" : ""}`}
    >
      <AmountRow label="Subtotal" amount={card.subtotal} />
      <AmountRow
        label={`Potongan ${customerName} ${discountPercent}%`}
        amount={-card.discountAmount}
      />
      <AmountRow label="Total" amount={card.total} className="text-heading font-bold" />
    </dl>
  );
}
