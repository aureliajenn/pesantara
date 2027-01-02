import type { Fact } from "@/lib/types";

export function FactList({ facts }: { facts: Fact[] }) {
  return (
    <div className="grid grid-cols-1 gap-2">
      <h4 className="font-semibold">Data yang dipakai</h4>
      <dl className="grid gap-1">
        {facts.map((fact, index) => (
          <div
            key={`${index}-${fact.label}`}
            className="grid grid-cols-[8rem_minmax(0,1fr)] items-baseline gap-3"
          >
            <dt className="text-muted">{fact.label}</dt>
            <dd className="wrap-anywhere">
              <span className="font-medium">{fact.value}</span>{" "}
              <span className="text-small text-muted">({fact.source})</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
