import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons";

type ConversationHeaderProps = {
  title?: string;
  detail?: string;
  leading?: ReactNode;
  action?: ReactNode;
  backHref?: string;
  backLabel?: string;
};

export function ConversationHeader({
  title,
  detail,
  leading,
  action,
  backHref = "/chat",
  backLabel = "Kembali ke daftar chat",
}: ConversationHeaderProps) {
  return (
    <header className="flex min-h-14 shrink-0 items-center gap-1 border-b border-border px-2 lg:px-6">
      <Link
        href={backHref}
        aria-label={backLabel}
        className="grid size-11 shrink-0 place-items-center rounded-full text-link hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
      >
        <ChevronLeftIcon className="size-5" />
      </Link>
      {leading}
      <div className={`min-w-0 flex-1 ${leading ? "pl-2" : ""}`}>
        {title && <h2 className="truncate text-heading font-bold">{title}</h2>}
        {detail && <p className="text-small text-muted">{detail}</p>}
      </div>
      {action}
    </header>
  );
}
