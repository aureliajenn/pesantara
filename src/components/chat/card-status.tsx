import type { ReactNode } from "react";

export function CardStatus({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <p className="flex min-h-11 items-center gap-2 border-b border-border bg-background px-4 font-semibold lg:px-5 [&_svg]:size-4.5">
      {icon}
      {children}
    </p>
  );
}
