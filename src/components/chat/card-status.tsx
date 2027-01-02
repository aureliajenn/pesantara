import type { ReactNode } from "react";
import { ProcessToggle } from "@/components/chat/process-toggle";

export function CardStatus({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-2 border-b border-border bg-[#fafafc] py-2 pr-2 pl-4 lg:pl-5">
      <p className="flex items-center gap-2 font-semibold [&_svg]:size-4.5">
        {icon}
        {children}
      </p>
      <ProcessToggle />
    </div>
  );
}
