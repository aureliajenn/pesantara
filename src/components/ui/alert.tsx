import type { ReactNode } from "react";
import { CheckIcon, ErrorIcon, InfoIcon, WarningIcon } from "@/components/icons";

type AlertTone = "info" | "success" | "warning" | "danger";

type AlertProps = {
  tone?: AlertTone;
  title?: string;
  action?: ReactNode;
  showIcon?: boolean;
  className?: string;
  children?: ReactNode;
};

const TONES: Record<AlertTone, { style: string; icon: ReactNode }> = {
  info: { style: "bg-primary-soft text-link", icon: <InfoIcon /> },
  success: { style: "bg-success-soft text-success", icon: <CheckIcon /> },
  warning: { style: "bg-warning-soft text-warning", icon: <WarningIcon /> },
  danger: { style: "bg-danger-soft text-danger", icon: <ErrorIcon /> },
};

export function Alert({
  tone = "info",
  title,
  action,
  showIcon = true,
  className = "",
  children,
}: AlertProps) {
  const { style, icon } = TONES[tone];

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 ${style} ${className}`}
    >
      <div className="flex min-w-0 flex-1 basis-48 items-center gap-2">
        {showIcon && icon}
        <div>
          {title && <p className="font-semibold">{title}</p>}
          {children}
        </div>
      </div>
      {action}
    </div>
  );
}
