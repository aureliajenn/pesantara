import type { ComponentType, SVGProps } from "react";
import {
  AnsweredIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  ErrorIcon,
  LoaderIcon,
  OrderIcon,
  QuestionIcon,
  ReviewIcon,
  WarningIcon,
} from "@/components/icons";
import type { Channel, RequestLabel, RequestStatus } from "@/lib/types";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export const REQUEST_STATUS: Record<RequestStatus, { text: string; Icon: Icon; color: string }> = {
  WAITING_APPROVAL: { text: "Perlu dicek", Icon: ReviewIcon, color: "text-link" },
  PROCESSING: { text: "Sedang diproses", Icon: LoaderIcon, color: "text-foreground-soft" },
  WAITING_CUSTOMER: { text: "Menunggu balasan", Icon: ClockIcon, color: "text-warning" },
  FAILED: { text: "Gagal diproses", Icon: ErrorIcon, color: "text-danger" },
  COMPLETED: { text: "Selesai", Icon: CheckIcon, color: "text-success" },
  ANSWERED: { text: "Dijawab", Icon: AnsweredIcon, color: "text-success" },
  NO_REPLY: { text: "Ditutup tanpa balasan", Icon: CheckIcon, color: "text-foreground-soft" },
  REJECTED: { text: "Ditolak", Icon: CloseIcon, color: "text-foreground-soft" },
};

export const REQUEST_LABEL: Record<RequestLabel, { text: string; Icon: Icon }> = {
  ORDER: { text: "Pesanan", Icon: OrderIcon },
  QUESTION: { text: "Pertanyaan", Icon: QuestionIcon },
  MANUAL: { text: "Perlu ditangani langsung", Icon: WarningIcon },
};

export const CHANNEL: Record<Channel, string> = {
  WEB: "Web agen",
  WHATSAPP: "WhatsApp",
};
