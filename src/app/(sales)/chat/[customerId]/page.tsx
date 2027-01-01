import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeftIcon } from "@/components/icons";
import { EmptyState } from "@/components/ui/states";
import { getChat } from "@/lib/mock-data/chats";

export const metadata: Metadata = { title: "Chat | Pesantara" };

export default async function ConversationPage({ params }: PageProps<"/chat/[customerId]">) {
  const { customerId } = await params;
  const chat = await getChat(customerId);
  if (!chat) notFound();

  return (
    <section aria-label={`Chat ${chat.customerName}`} className="flex min-h-0 flex-1 flex-col">
      <header className="flex min-h-14 shrink-0 items-center gap-2 border-b border-border px-2 lg:px-6">
        <Link
          href="/chat"
          aria-label="Kembali ke daftar chat"
          className="grid size-11 place-items-center rounded-full text-link hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
        >
          <ChevronLeftIcon className="size-5" />
        </Link>
        <h2 className="truncate text-heading font-bold">{chat.customerName}</h2>
      </header>
      <EmptyState
        title="Percakapan"
        description="Halaman ini sedang dibuat."
        className="flex-1 content-center bg-background"
      />
    </section>
  );
}
