type InfoRowsProps = { rows: readonly { label: string; value: string }[] };

// Short facts in a gray box, with the label on the left and the value on the right.
export function InfoRows({ rows }: InfoRowsProps) {
  return (
    <dl className="grid grid-cols-1 gap-2 rounded-2xl bg-background px-4 py-3">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex items-center justify-between gap-3">
          <dt className="shrink-0 text-small text-muted">{label}</dt>
          <dd className="text-right text-heading font-semibold wrap-anywhere select-all">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
