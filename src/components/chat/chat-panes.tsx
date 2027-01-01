"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";

export function ChatPanes({ list, children }: { list: ReactNode; children: ReactNode }) {
  const chatOpen = useSelectedLayoutSegment() !== null;

  return (
    <div
      data-conversation={chatOpen || undefined}
      className="flex min-h-full flex-col bg-surface data-conversation:h-full lg:grid lg:h-full lg:grid-cols-[18.75rem_minmax(0,1fr)] lg:overflow-hidden lg:rounded-3xl lg:border lg:border-border xl:grid-cols-[21rem_minmax(0,1fr)]"
    >
      <section
        aria-label="Daftar chat"
        className={`flex-col lg:flex lg:min-h-0 lg:border-r lg:border-border ${chatOpen ? "hidden" : "flex"}`}
      >
        <h1 className="shrink-0 px-4 py-4 text-heading font-bold">Chat</h1>
        {list}
      </section>
      <div className={`min-h-0 min-w-0 flex-1 flex-col lg:flex ${chatOpen ? "flex" : "hidden"}`}>{children}</div>
    </div>
  );
}
