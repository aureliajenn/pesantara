"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Logo } from "@/components/brand/logo";
import { StoreIcon } from "@/components/icons";
import { IconTile } from "@/components/ui/icon-tile";

type AgentPanesProps = { shopName: string; list: ReactNode; children: ReactNode };

export function AgentPanes({ shopName, list, children }: AgentPanesProps) {
  const chatOpen = useSelectedLayoutSegment() !== null;

  return (
    <div className="flex h-dvh flex-col bg-linear-to-b from-[#f9fbfe] to-[#eef4fc] lg:grid lg:grid-rows-[minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)]">
      <aside
        aria-label="Daftar penjual"
        className={`min-h-0 flex-1 flex-col bg-surface lg:flex lg:border-r lg:border-border ${chatOpen ? "hidden" : "flex"}`}
      >
        <header className="flex min-h-15 shrink-0 items-center border-b border-border px-4 lg:min-h-16 lg:px-6">
          <Logo />
        </header>
        <h1 className="shrink-0 px-4 pt-5 pb-2 text-heading font-bold lg:px-6">Chat</h1>
        {list}
        <footer className="mx-3 flex shrink-0 items-center gap-3 border-t border-border py-3 pl-1 lg:pl-3">
          <IconTile Icon={StoreIcon} className="text-foreground-soft lg:size-9" />
          <p className="min-w-0 flex-1 truncate text-emphasis font-semibold">{shopName}</p>
          <SignOutButton role="agent" />
        </footer>
      </aside>
      <main className={`min-h-0 min-w-0 flex-1 flex-col lg:flex ${chatOpen ? "flex" : "hidden"}`}>
        {children}
      </main>
    </div>
  );
}
