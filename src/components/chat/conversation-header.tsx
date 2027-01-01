import Link from "next/link";
import { ChevronLeftIcon } from "@/components/icons";

export function ConversationHeader({ title, detail }: { title?: string; detail?: string }) {
  return (
    <header className="flex min-h-14 shrink-0 items-center gap-1 border-b border-border px-2 lg:px-6">
      <Link
        href="/chat"
        aria-label="Kembali ke daftar chat"
        className="grid size-11 shrink-0 place-items-center rounded-full text-link hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
      >
        <ChevronLeftIcon className="size-5" />
      </Link>
      <div className="min-w-0">
        {title && <h2 className="truncate text-heading font-bold">{title}</h2>}
        {detail && <p className="text-small text-muted">{detail}</p>}
      </div>
    </header>
  );
}
