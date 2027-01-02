import type { ReactNode } from "react";

type DetailListProps = { items: readonly { label: string; value: ReactNode }[] };

// Facts as a small label with its value below, one per row.
export function DetailList({ items }: DetailListProps) {
  return (
    <dl className="grid grid-cols-1 divide-y divide-border">
      {items.map(({ label, value }) => (
        <div key={label} className="grid gap-0.5 py-2 first:pt-0 last:pb-0">
          <dt className="text-small font-semibold text-table-head">{label}</dt>
          <dd className="font-semibold wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
