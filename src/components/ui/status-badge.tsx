import type { ReactNode } from "react";

type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

type StatusBadgeProps = {
  tone?: StatusTone;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

const TONES: Record<StatusTone, string> = {
  neutral: "bg-neutral-soft text-foreground-soft",
  info: "bg-primary-soft text-link",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export function StatusBadge({ tone = "neutral", icon, className = "", children }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex min-h-6 w-fit items-center gap-1 rounded-full px-2 text-small font-medium whitespace-nowrap [&_svg]:size-3.5 ${TONES[tone]} ${className}`}
    >
      {icon}
      {children}
    </span>
  );
}
