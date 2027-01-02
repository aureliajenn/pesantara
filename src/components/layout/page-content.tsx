import type { ReactNode } from "react";

// The space around everything below a PageHeader.
export function PageContent({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 px-4 pt-4 pb-6 lg:px-6">{children}</div>;
}
