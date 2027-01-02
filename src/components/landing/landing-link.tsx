import Link from "next/link";
import type { ReactNode } from "react";

const VARIANTS = {
  primary: "bg-primary text-on-primary shadow-primary hover:bg-primary-hover",
  secondary: "bg-surface text-foreground ring-1 ring-border-strong ring-inset hover:bg-primary-soft",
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
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${compact ? "min-h-11 px-5 lg:min-h-9" : "min-h-11 px-6 text-[0.9375rem]"} ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
