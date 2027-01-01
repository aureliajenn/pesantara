import Link from "next/link";
import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-primary font-semibold text-on-primary shadow-primary hover:bg-primary-hover",
  secondary:
    "bg-surface font-medium text-foreground ring-1 ring-border-strong ring-inset hover:bg-background",
  ghost: "font-medium text-link hover:bg-primary-soft",
};

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: keyof typeof VARIANTS };

// A link that looks like a button, for actions that open another page.
export function ButtonLink({ variant = "secondary", className = "", ...props }: ButtonLinkProps) {
  return (
    <Link
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-9 [&_svg]:size-4 ${VARIANTS[variant]} ${className}`}
    />
  );
}
