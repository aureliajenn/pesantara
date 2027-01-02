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
  className?: string;
};

export function ConversationHeader({
  title,
  detail,
  leading,
  action,
  backHref = "/chat",
  backLabel = "Kembali ke daftar chat",
  className = "bg-[#f9fbfe]/94 lg:min-h-14",
}: ConversationHeaderProps) {
  return (
    <header
      className={`flex min-h-15 shrink-0 items-center gap-1 px-2 shadow-bar lg:px-6 ${className}`}
    >
      <Link
        href={backHref}
        aria-label={backLabel}
        className="grid size-11 shrink-0 place-items-center rounded-full text-link hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
      >
        <ChevronLeftIcon className="size-5" />
      </Link>
      {leading}
      <div className={`min-w-0 flex-1 ${leading ? "pl-2" : ""}`}>
        {title && <h2 className="truncate text-heading font-bold tracking-[-0.01em]">{title}</h2>}
        {detail && <p className="text-small text-muted">{detail}</p>}
      </div>
      {action}
    </header>
  );
}
