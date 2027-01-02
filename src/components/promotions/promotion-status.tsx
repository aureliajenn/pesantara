import type { ComponentType } from "react";
import {
  CheckIcon,
  ClockIcon,
  CloseIcon,
  DoubleCheckIcon,
  ErrorIcon,
  OrderIcon,
  ReviewIcon,
} from "@/components/icons";
import { StatusText } from "@/components/ui/status-text";
import type { PromotionStatus } from "@/lib/types";

type Details = { text: string; Icon: ComponentType<{ className?: string }>; color: string };

const PROMOTION_STATUS: Record<PromotionStatus, Details> = {
  PROPOSED: { text: "Usulan", Icon: ReviewIcon, color: "text-link" },
  REJECTED_BY_SALES: { text: "Ditolak sales", Icon: CloseIcon, color: "text-foreground-soft" },
  SENT: { text: "Terkirim", Icon: DoubleCheckIcon, color: "text-success" },
  SEND_FAILED: { text: "Gagal dikirim", Icon: ErrorIcon, color: "text-danger" },
  ACCEPTED: { text: "Diterima pelanggan", Icon: CheckIcon, color: "text-success" },
  DECLINED: { text: "Ditolak pelanggan", Icon: CloseIcon, color: "text-foreground-soft" },
  USED: { text: "Dipakai", Icon: OrderIcon, color: "text-foreground-soft" },
  EXPIRED: { text: "Kedaluwarsa", Icon: ClockIcon, color: "text-warning" },
};

export function PromotionStatusText({ status }: { status: PromotionStatus }) {
  return <StatusText {...PROMOTION_STATUS[status]} />;
}

// For the top bar of a pop-up.
export function PromotionStatusPill({ status }: { status: PromotionStatus }) {
  return (
    <StatusText {...PROMOTION_STATUS[status]} color="text-foreground" background="bg-menu-hover" />
  );
}
