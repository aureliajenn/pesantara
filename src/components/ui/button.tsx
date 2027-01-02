import type { ComponentProps, ReactNode } from "react";
import { LoaderIcon } from "@/components/icons";

type ButtonVariant = "primary" | "secondary" | "soft" | "ghost" | "danger";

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
  // "lg" keeps the phone size on laptops, for pages with one main action.
  size?: "md" | "lg";
  loading?: boolean;
} & (IconOnlyProps | TextProps);

const BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-4.5";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary font-semibold text-on-primary shadow-primary enabled:hover:bg-primary-hover",
  secondary: "bg-surface font-medium text-foreground shadow-control enabled:hover:bg-background",
  soft: "bg-segment font-semibold text-link-strong enabled:hover:bg-border-strong",
  ghost: "font-medium text-link-strong enabled:hover:bg-primary-soft",
  danger: "bg-surface font-medium text-danger shadow-control enabled:hover:bg-danger-soft",
};

export function Button({
  variant = "secondary",
  size = "md",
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
  const shape = iconOnly ? "min-w-11 lg:min-w-8" : "px-4";
  const height = size === "lg" ? "text-emphasis" : "text-body lg:min-h-8";
  const loader = <LoaderIcon className="animate-spin" />;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${BASE} ${VARIANTS[variant]} ${height} ${shape} ${className}`}
      {...props}
    >
      {iconOnly ? (
        loading ? (
          loader
        ) : (
          children
        )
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
