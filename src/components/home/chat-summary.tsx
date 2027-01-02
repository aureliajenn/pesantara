import { SummaryArt } from "@/components/home/summary-art";
import { ArrowUpRightIcon, CalendarIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button-link";
import { formatChatTime, formatLongDate, formatRupiah } from "@/lib/format";
import type { ChatSummary, OrderCard } from "@/lib/types";

type ChatSummaryCardProps = {
  waiting: ChatSummary[];
  // The draft order of the newest waiting chat, when it has one.
  newestDraft: OrderCard | null;
};

function describeNewest({ customerName, lastMessage }: ChatSummary, draft: OrderCard | null) {
  if (!draft) return `${customerName} menunggu sejak ${formatChatTime(lastMessage.createdAt)}.`;
  const quantity = draft.lines.reduce((sum, line) => sum + line.quantity, 0);
  return `${customerName} memesan ${quantity} barang, total ${formatRupiah(draft.total)}.`;
}

export function ChatSummaryCard({ waiting, newestDraft }: ChatSummaryCardProps) {
  const newest = waiting[0];

  return (
    <section
      aria-label="Ringkasan"
      className="relative isolate flex flex-col justify-between gap-8 overflow-hidden rounded-panel bg-[linear-gradient(115deg,#fff_4%,#dcebfe_40%,#8fbdf8)] p-5 shadow-[0_0_0_1px_rgb(255_255_255/0.9),0_8px_28px_rgb(70_120_190/0.16)] md:min-h-63 lg:p-6"
    >
      <SummaryArt className="absolute top-0 right-0 -z-10 h-[76%] w-[46%] max-md:hidden" />
      <div className="grid gap-2 md:max-w-100">
        <p className="text-small text-[#3a4963]">Ringkasan</p>
        <h2 className="text-title font-semibold tracking-[-0.02em] text-balance">
          {newest ? `${waiting.length} chat belum diperiksa` : "Semua chat sudah diperiksa"}
        </h2>
        <p className="text-pretty text-muted">
          {newest
            ? describeNewest(newest, newestDraft)
            : "Chat baru dari toko akan muncul di sini."}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="flex items-center gap-2">
          <CalendarIcon className="size-4.5" />
          {formatLongDate(new Date())}
        </p>
        {newest ? (
          <ButtonLink
            href={`/chat/${newest.customerId}`}
            variant="primary"
            className="max-md:w-full"
          >
            Cek sekarang
            <ArrowUpRightIcon />
          </ButtonLink>
        ) : (
          <ButtonLink href="/pesanan">Lihat pesanan</ButtonLink>
        )}
      </div>
    </section>
  );
}
