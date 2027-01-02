import { ConversationHeader } from "@/components/chat/conversation-header";
import { EmptyState } from "@/components/ui/states";

export default function ConversationNotFound() {
  return (
    <>
      <ConversationHeader />
      <EmptyState
        title="Chat tidak ditemukan"
        description="Pilih toko lain di daftar chat."
        className="flex-1 content-center bg-background"
      />
    </>
  );
}
