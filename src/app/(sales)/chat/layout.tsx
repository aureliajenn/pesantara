import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { ChatList } from "@/components/chat/chat-list";
import { ListPanes } from "@/components/layout/list-panes";
import { ReloadButton } from "@/components/ui/reload-button";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { getChats } from "@/lib/mock-data/chats";
import { requireSalesUser } from "@/lib/session";

async function ChatListLoader() {
  await requireSalesUser();
  const chats = await getChats().catch(() => null);
  if (!chats) {
    return (
      <ErrorState
        title="Daftar chat gagal dimuat"
        description="Periksa koneksi internet, lalu muat ulang."
        action={<ReloadButton />}
      />
    );
  }
  return <ChatList chats={chats} />;
}

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <ListPanes
      title="Chat"
      listLabel="Daftar chat"
      list={
        <Suspense fallback={<LoadingState label="Memuat daftar chat…" className="px-4 pt-4" />}>
          <ChatListLoader />
        </Suspense>
      }
    >
      <AutoRefresh />
      {children}
    </ListPanes>
  );
}
