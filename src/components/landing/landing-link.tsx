import Link from "next/link";
import type { ReactNode } from "react";

const VARIANTS = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "bg-surface text-foreground inset-ring inset-ring-[#b9c8de] hover:bg-[#eef4fc]",
  outline: "bg-surface text-[#1f56b8] inset-ring-[1.5px] inset-ring-primary hover:bg-[#eef4fc]",
};

type LandingLinkProps = {
  href: string;
  variant?: keyof typeof VARIANTS;
  compact?: boolean;
  className?: string;
  children: ReactNode;
};

export function LandingLink({
  href,
  variant = "primary",
  compact = false,
  className = "",
  children,
}: LandingLinkProps) {
  const size = compact
    ? "px-4 text-[0.9375rem] md:min-h-9 md:px-5 md:text-[0.8125rem]"
    : `px-6 text-[0.9375rem] ${variant === "primary" ? "shadow-primary" : ""}`;

  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center justify-center rounded-full font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${size} ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
