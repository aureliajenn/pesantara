import Image from "next/image";
import { ButtonLink } from "@/components/ui/button-link";
import { formatChatTime } from "@/lib/format";
import type { ChatSummary } from "@/lib/types";

export function ChatSummaryCard({ waiting }: { waiting: ChatSummary[] }) {
  const oldest = waiting.toSorted((a, b) =>
    a.lastMessage.createdAt.localeCompare(b.lastMessage.createdAt),
  )[0];

  return (
    <section
      aria-label="Ringkasan"
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 overflow-clip rounded-panel bg-linear-to-r from-surface to-primary-soft p-5 shadow-panel lg:px-8"
    >
      <div>
        <h2 className="text-display font-bold tracking-tight text-balance">
          {oldest ? `${waiting.length} chat perlu dicek` : "Semua chat sudah dicek"}
        </h2>
        <p className="mt-2 mb-5 text-emphasis text-pretty text-foreground-soft">
          {oldest
            ? `${oldest.customerName} menunggu paling lama, sejak ${formatChatTime(oldest.lastMessage.createdAt)}.`
            : "Chat baru dari toko akan muncul di sini."}
        </p>
        {oldest ? (
          <ButtonLink href={`/chat/${oldest.customerId}`} variant="primary">
            Cek sekarang
          </ButtonLink>
        ) : (
          <ButtonLink href="/pesanan">Lihat pesanan</ButtonLink>
        )}
      </div>
      <Image
        src={`/images/mascot/${oldest ? "inspecting" : "done"}.webp`}
        alt=""
        width={840}
        height={840}
        preload
        sizes="176px"
        className="-my-3 h-auto w-28 md:w-40 lg:w-44"
      />
    </section>
  );
}
