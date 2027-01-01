import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  detail?: string;
  leading?: ReactNode;
  action?: ReactNode;
};

export function PageHeader({ title, detail, leading, action }: PageHeaderProps) {
  return (
    <header className="flex min-h-16 flex-wrap items-center gap-3 px-4 py-3 lg:px-6">
      {leading}
      <div className="min-w-0 grow basis-40">
        <h1 className="truncate text-title font-bold">{title}</h1>
        {detail && <p className="text-small text-muted">{detail}</p>}
      </div>
      {action}
    </header>
  );
}
