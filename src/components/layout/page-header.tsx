import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  detail?: string;
  leading?: ReactNode;
  action?: ReactNode;
};

export function PageHeader({ title, detail, leading, action }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex min-h-15 flex-wrap items-center gap-x-3 gap-y-2 bg-[#f9fbfe]/94 px-4 py-2 shadow-bar backdrop-blur-xl lg:min-h-14 lg:px-6">
      {leading}
      <div className="flex min-w-0 grow items-baseline gap-x-2 max-md:flex-col">
        <h1 className="truncate text-heading font-bold tracking-[-0.01em]">{title}</h1>
        {detail && <p className="shrink-0 text-small text-muted">{detail}</p>}
      </div>
      {action}
    </header>
  );
}
