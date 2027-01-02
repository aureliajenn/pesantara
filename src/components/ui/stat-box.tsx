type StatBoxProps = { stats: readonly { label: string; value: string }[] };

// A few numbers side by side in a gray box, such as the stock before and after a change.
export function StatBox({ stats }: StatBoxProps) {
  return (
    <dl aria-live="polite" className="grid grid-cols-3 gap-3 rounded-2xl bg-background px-4 py-3">
      {stats.map(({ label, value }) => (
        <div key={label} className="grid content-start gap-0.5">
          <dt className="text-small text-muted">{label}</dt>
          <dd className="text-heading font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
