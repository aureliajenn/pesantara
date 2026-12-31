import type { ComponentProps, ReactNode } from "react";
import { LoaderIcon } from "@/components/icons";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type IconOnlyProps = {
  iconOnly: true;
  "aria-label": string;
  leadingIcon?: never;
  trailingIcon?: never;
};

type TextProps = {
  iconOnly?: false;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  loading?: boolean;
} & (IconOnlyProps | TextProps);

const BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full text-body whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-9 [&_svg]:size-4";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary font-semibold text-on-primary shadow-primary enabled:hover:bg-primary-hover",
  secondary:
    "bg-surface font-medium text-foreground ring-1 ring-border-strong ring-inset enabled:hover:bg-background",
  ghost: "font-medium text-link enabled:hover:bg-primary-soft",
  danger:
    "bg-surface font-medium text-danger ring-1 ring-border-strong ring-inset enabled:hover:bg-danger-soft",
};

export function Button({
  variant = "secondary",
  loading = false,
  iconOnly = false,
  leadingIcon,
  trailingIcon,
  disabled,
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const shape = iconOnly ? "min-w-11 lg:min-w-9" : "px-4";
  const loader = <LoaderIcon className="animate-spin" />;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${BASE} ${VARIANTS[variant]} ${shape} ${className}`}
      {...props}
    >
      {iconOnly ? (
        loading ? loader : children
      ) : (
        <>
          {loading ? loader : leadingIcon}
          {children}
          {trailingIcon}
        </>
      )}
    </button>
  );
}
