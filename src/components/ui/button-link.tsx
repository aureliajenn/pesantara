import Link from "next/link";
import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-primary font-semibold text-on-primary shadow-primary hover:bg-primary-hover",
  secondary: "bg-surface font-medium text-foreground shadow-control hover:bg-background",
  ghost: "font-medium text-link-strong hover:bg-primary-soft",
};

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: keyof typeof VARIANTS };

// A link that looks like a button, for actions that open another page.
export function ButtonLink({ variant = "secondary", className = "", ...props }: ButtonLinkProps) {
  return (
    <Link
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-8 [&_svg]:size-4.5 ${VARIANTS[variant]} ${className}`}
    />
  );
}
