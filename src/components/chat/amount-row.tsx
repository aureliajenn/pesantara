import { formatRupiah } from "@/lib/format";

type AmountRowProps = { label: string; amount: number; className?: string };

export function AmountRow({ label, amount, className = "" }: AmountRowProps) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${className}`}>
      <dt className="min-w-0">{label}</dt>
      <dd className="shrink-0">{formatRupiah(amount)}</dd>
    </div>
  );
}
