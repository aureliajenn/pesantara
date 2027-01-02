"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";

type ListPanesProps = {
  title: string;
  listLabel: string;
  action?: ReactNode;
  list: ReactNode;
  children: ReactNode;
};

// A list on the left and the chosen item on the right. Phones show one of them at a time.
export function ListPanes({ title, listLabel, action, list, children }: ListPanesProps) {
  const itemOpen = useSelectedLayoutSegment() !== null;

  return (
    <div
      data-conversation={itemOpen || undefined}
      className="flex min-h-full flex-col bg-surface data-conversation:h-full lg:grid lg:h-full lg:grid-cols-[18.75rem_minmax(0,1fr)] lg:overflow-hidden xl:grid-cols-[21rem_minmax(0,1fr)]"
    >
      <section
        aria-label={listLabel}
        className={`flex-col lg:flex lg:min-h-0 lg:border-r lg:border-border ${itemOpen ? "hidden" : "flex"}`}
      >
        <div className="flex min-h-15 shrink-0 items-center justify-between gap-3 bg-[#f9fbfe]/94 px-4 py-2 shadow-bar lg:min-h-14 lg:px-6">
          <h1 className="text-heading font-bold tracking-[-0.01em]">{title}</h1>
          {action}
        </div>
        {list}
      </section>
      <div className={`min-h-0 min-w-0 flex-1 flex-col lg:flex ${itemOpen ? "flex" : "hidden"}`}>
        {children}
      </div>
    </div>
  );
}
