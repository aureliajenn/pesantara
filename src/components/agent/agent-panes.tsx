"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { LogOutIcon, StoreIcon } from "@/components/icons";

type AgentPanesProps = { shopName: string; list: ReactNode; children: ReactNode };

export function AgentPanes({ shopName, list, children }: AgentPanesProps) {
  const chatOpen = useSelectedLayoutSegment() !== null;

  return (
    <div className="flex h-dvh flex-col bg-surface lg:grid lg:grid-cols-[20rem_minmax(0,1fr)]">
      <aside
        aria-label="Daftar penjual"
        className={`min-h-0 flex-1 flex-col lg:flex lg:border-r lg:border-border ${chatOpen ? "hidden" : "flex"}`}
      >
        <header className="flex min-h-14 shrink-0 items-center border-b border-border px-4 lg:px-6">
          <Logo />
        </header>
        <h1 className="shrink-0 px-4 pt-4 pb-2 text-heading font-bold lg:px-6">Chat</h1>
        {list}
        <footer className="mx-3 flex shrink-0 items-center gap-3 border-t border-border py-3 pl-1 lg:pl-3">
          <StoreIcon className="size-5 shrink-0 text-muted" />
          <p className="min-w-0 flex-1 truncate font-semibold">{shopName}</p>
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 rounded-full px-3 font-medium hover:bg-background focus-visible:outline-2 focus-visible:outline-primary lg:min-h-9"
          >
            <LogOutIcon className="size-4 text-danger" />
            Keluar
          </Link>
        </footer>
      </aside>
      <main className={`min-h-0 min-w-0 flex-1 flex-col lg:flex ${chatOpen ? "flex" : "hidden"}`}>
        {children}
      </main>
    </div>
  );
}
