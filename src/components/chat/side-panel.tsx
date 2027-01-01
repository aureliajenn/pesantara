"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

type SidePanelProps = {
  id: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function SidePanel({ id, title, onClose, children }: SidePanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <aside
      id={id}
      aria-label={title}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      className="absolute inset-y-0 right-0 z-10 flex w-full flex-col border-border bg-surface md:w-90 md:border-l md:shadow-popup xl:static xl:w-80 xl:shrink-0 xl:shadow-none"
    >
      <header className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-border pr-2 pl-4 lg:pl-5">
        <h2 className="text-heading font-bold">{title}</h2>
        <Button ref={closeRef} variant="ghost" iconOnly aria-label="Tutup panel" onClick={onClose}>
          <CloseIcon />
        </Button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 lg:p-5">{children}</div>
    </aside>
  );
}
