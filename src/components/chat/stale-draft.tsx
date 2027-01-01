import { CloseIcon } from "@/components/icons";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatRupiah } from "@/lib/format";
import { describeLines } from "@/lib/order-lines";
import type { StaleDraft as StaleDraftData } from "@/lib/types";

export function StaleDraft({ draft }: { draft: StaleDraftData }) {
  return (
    <section
      aria-label="Draf lama, usang"
      className="mt-2 grid gap-1 rounded-panel border border-dashed border-border-input bg-neutral-soft px-4 py-3 text-foreground-soft lg:px-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">Draf pesanan</h3>
        <StatusBadge icon={<CloseIcon />} className="ring-1 ring-border-strong ring-inset">
          Usang
        </StatusBadge>
      </div>
      <s>
        {describeLines(draft.lines)}, {formatRupiah(draft.total)}
      </s>
      <p className="wrap-anywhere">{draft.reason}</p>
    </section>
  );
}
