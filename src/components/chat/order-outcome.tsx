import type { ComponentType } from "react";
import { REQUEST_LABEL } from "@/components/chat/request-labels";
import { AnsweredIcon, BoxIcon, CheckIcon, CloseIcon, TruckIcon } from "@/components/icons";
import { formatClock, formatRupiah } from "@/lib/format";
import { describeLines } from "@/lib/order-lines";
import type { OrderOutcome as OrderOutcomeData, ShippingStatus } from "@/lib/types";

type Status = { text: string; Icon: ComponentType<{ className?: string }>; color: string };

const SHIPPING: Record<ShippingStatus, Status> = {
  PREPARING: { text: "Disiapkan", Icon: BoxIcon, color: "text-warning" },
  SHIPPED: { text: "Dikirim", Icon: TruckIcon, color: "text-link" },
  RECEIVED: { text: "Diterima", Icon: CheckIcon, color: "text-success" },
  CANCELLED: { text: "Dibatalkan", Icon: CloseIcon, color: "text-foreground-soft" },
};
const REJECTED: Status = { text: "Ditolak", Icon: CloseIcon, color: "text-foreground-soft" };
const ANSWERED: Status = { text: "Dijawab", Icon: AnsweredIcon, color: "text-success" };
const NO_REPLY: Status = {
  text: "Ditutup tanpa balasan",
  Icon: CheckIcon,
  color: "text-foreground-soft",
};

function describeOutcome(outcome: OrderOutcomeData): { title: string; verb: string; status: Status } {
  switch (outcome.status) {
    case "APPROVED":
      return {
        title: `Pesanan ${outcome.orderNumber}`,
        verb: "Disetujui",
        status: SHIPPING[outcome.shippingStatus],
      };
    case "REJECTED":
      return {
        title: outcome.label === "ORDER" ? "Pesanan ditolak" : "Chat ditolak",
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

export function OrderOutcome({ outcome }: { outcome: OrderOutcomeData }) {
  const approved = outcome.status === "APPROVED";
  const { title, verb, status } = describeOutcome(outcome);
  const LabelIcon = REQUEST_LABEL[outcome.label].Icon;

  return (
    <article
      aria-label={title}
      className={`w-[min(88%,22.5rem)] justify-self-end rounded-panel p-1 ${approved ? "bg-primary/15" : "bg-border"}`}
    >
      <div className="flex items-start gap-3 rounded-2xl bg-surface p-3">
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-lg text-on-primary ${approved ? "bg-primary" : "bg-muted"}`}
        >
          <LabelIcon className="size-5" />
        </span>
        <div className="grid min-w-0 gap-0.5">
          <p className="font-semibold">{title}</p>
          {outcome.lines.length > 0 ? (
            <>
              <p className="text-small text-foreground-soft">
                {describeLines(outcome.lines)}
              </p>
              <p className="text-small font-semibold">{formatRupiah(outcome.total)}</p>
            </>
          ) : (
            outcome.label === "ORDER" && (
              <p className="text-small text-foreground-soft">Belum ada rincian barang</p>
            )
          )}
          <p className={`flex items-center gap-1.5 text-small font-medium ${status.color}`}>
            <status.Icon className="size-3.5" />
            {status.text}
          </p>
        </div>
      </div>
      <p className="px-3 py-1.5 text-small wrap-anywhere text-foreground-soft">
        {verb} oleh {outcome.closedBy},{" "}
        <time dateTime={outcome.closedAt}>{formatClock(outcome.closedAt)}</time>.
        {outcome.status === "REJECTED" && ` Alasan: ${outcome.reason}`}
      </p>
    </article>
  );
}
