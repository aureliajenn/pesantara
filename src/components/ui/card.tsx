import type { ComponentProps, ReactNode } from "react";

type CardProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  action?: ReactNode;
  flush?: boolean;
};

export function Card({ title, action, flush = false, className = "", children, ...props }: CardProps) {
  const padding = flush ? "overflow-hidden" : "p-4 lg:p-5";

  return (
    <section
      {...props}
      className={`rounded-panel bg-surface shadow-panel ${padding} ${className}`}
    >
      {(title || action) && (
        <header
          className={`flex min-h-11 flex-wrap items-center justify-between gap-2 lg:min-h-9 ${flush ? "px-4 py-2 lg:px-5" : "mb-3"}`}
        >
          {title && <h2 className="text-heading font-semibold">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
