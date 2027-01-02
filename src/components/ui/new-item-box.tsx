import type { ReactNode } from "react";

// Extra fields for a name that is typed but does not exist yet, such as a new shop.
export function NewItemBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid grid-cols-1 gap-3 rounded-2xl bg-background p-4">
      <h3 className="text-small font-semibold text-muted">{title}</h3>
      {children}
    </section>
  );
}
