import type { ComponentType } from "react";
import {
  CheckIcon,
  ClockIcon,
  CloseIcon,
  ErrorIcon,
  OrderIcon,
  ReviewIcon,
  SendIcon,
} from "@/components/icons";
import type { PromotionStatus } from "@/lib/types";

type Details = { text: string; Icon: ComponentType<{ className?: string }>; color: string };

const PROMOTION_STATUS: Record<PromotionStatus, Details> = {
  PROPOSED: { text: "Usulan", Icon: ReviewIcon, color: "text-link" },
  REJECTED_BY_SALES: { text: "Ditolak sales", Icon: CloseIcon, color: "text-foreground-soft" },
  SENT: { text: "Terkirim", Icon: SendIcon, color: "text-success" },
  SEND_FAILED: { text: "Gagal dikirim", Icon: ErrorIcon, color: "text-danger" },
  ACCEPTED: { text: "Diterima pelanggan", Icon: CheckIcon, color: "text-success" },
  DECLINED: { text: "Ditolak pelanggan", Icon: CloseIcon, color: "text-foreground-soft" },
  USED: { text: "Dipakai", Icon: OrderIcon, color: "text-foreground-soft" },
  EXPIRED: { text: "Kedaluwarsa", Icon: ClockIcon, color: "text-warning" },
};

export function PromotionStatusText({ status }: { status: PromotionStatus }) {
  const { text, Icon, color } = PROMOTION_STATUS[status];
  return (
    <span className={`flex items-center gap-1.5 font-medium ${color}`}>
      <Icon className="size-4 shrink-0" />
      {text}
    </span>
  );
}
