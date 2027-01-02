import type { ComponentType } from "react";
import { ProcessToggle } from "@/components/chat/process-toggle";
import { REQUEST_LABEL } from "@/components/chat/request-labels";
import { SHIPPING_STATUS } from "@/components/orders/shipping-status";
import { AnsweredIcon, CheckIcon, CloseIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button-link";
import { StatusText } from "@/components/ui/status-text";
import { formatClock, formatRupiah } from "@/lib/format";
import { describeLines } from "@/lib/order-lines";
import type { OrderOutcome as OrderOutcomeData } from "@/lib/types";

type Status = { text: string; Icon: ComponentType<{ className?: string }>; color: string };

const REJECTED: Status = { text: "Ditolak", Icon: CloseIcon, color: "text-foreground-soft" };
const ANSWERED: Status = { text: "Dijawab", Icon: AnsweredIcon, color: "text-success" };
const CHANGED: Status = { text: "Pesanan diubah", Icon: CheckIcon, color: "text-success" };
const NO_REPLY: Status = {
  text: "Ditutup tanpa balasan",
  Icon: CheckIcon,
  color: "text-foreground-soft",
};

function describeOutcome(outcome: OrderOutcomeData): {
  title: string;
  verb: string;
  status: Status;
} {
  switch (outcome.status) {
    case "APPROVED":
      return {
        title: `Pesanan ${outcome.orderNumber}`,
        verb: "Disetujui",
        status: SHIPPING_STATUS[outcome.shippingStatus],
      };
    case "CHANGED":
      return { title: `Pesanan ${outcome.orderNumber}`, verb: "Diubah", status: CHANGED };
    case "CANCELLED":
      return {
        title: `Pesanan ${outcome.orderNumber}`,
        verb: "Dibatalkan",
        status: SHIPPING_STATUS.CANCELLED,
      };
    case "REJECTED":
      return {
        title: outcome.orderNumber
          ? `Permintaan untuk ${outcome.orderNumber} ditolak`
          : outcome.label === "ORDER"
            ? "Pesanan ditolak"
            : "Chat ditolak",
        verb: "Ditolak",
        status: REJECTED,
      };
    case "ANSWERED":
      return {
        title: outcome.label === "MANUAL" ? "Ditangani langsung" : "Pertanyaan",
        verb: "Dijawab",
        status: ANSWERED,
      };
    case "NO_REPLY":
      return { title: "Chat ditutup", verb: "Ditutup", status: NO_REPLY };
  }
}

export function OrderOutcome({ outcome, latest }: { outcome: OrderOutcomeData; latest: boolean }) {
  const approved = outcome.status === "APPROVED" || outcome.status === "CHANGED";
  const linked = approved || outcome.status === "CANCELLED";
  const { title, verb, status } = describeOutcome(outcome);
  const LabelIcon = REQUEST_LABEL[outcome.label].Icon;

  return (
    <article
      aria-label={title}
      className={`w-[min(88%,22.5rem)] justify-self-end rounded-panel p-1 ${approved ? "bg-bubble" : "bg-border"}`}
    >
      <div className="flex items-start gap-3 rounded-2xl bg-surface p-3">
        <span
          className={`grid size-8 shrink-0 self-center place-items-center rounded-lg text-on-primary ${approved ? "bg-primary" : "bg-muted"}`}
        >
          <LabelIcon className="size-5" />
        </span>
        <div className="grid min-w-0 gap-0.5">
          <p className="font-semibold">{title}</p>
          {outcome.lines.length > 0 ? (
            <p className="text-small text-muted">
              {describeLines(outcome.lines)}, {formatRupiah(outcome.total)}
            </p>
          ) : (
            outcome.label === "ORDER" &&
            !(outcome.status === "REJECTED" && outcome.orderNumber) && (
              <p className="text-small text-foreground-soft">Belum ada rincian barang</p>
            )
          )}
          <StatusText {...status} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 pl-3">
        <p className="py-1.5 text-small wrap-anywhere text-foreground-soft">
          {verb} oleh {outcome.closedBy},{" "}
          <time dateTime={outcome.closedAt}>{formatClock(outcome.closedAt)}</time>.
          {outcome.status === "REJECTED" && ` Alasan: ${outcome.reason}`}
        </p>
        {latest && <ProcessToggle />}
      </div>
      {linked && (
        <ButtonLink
          href={`/pesanan?nomor=${outcome.orderNumber}`}
          aria-label={`Lihat rincian ${title}`}
          className="w-full rounded-2xl! text-link!"
        >
          Lihat rincian
        </ButtonLink>
      )}
    </article>
  );
}
