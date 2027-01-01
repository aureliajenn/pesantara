import { ConversationHeader } from "@/components/chat/conversation-header";
import { EmptyState } from "@/components/ui/states";

export default function SellerNotFound() {
  return (
    <>
      <ConversationHeader backHref="/agen" backLabel="Kembali ke daftar penjual" />
      <EmptyState
        title="Penjual tidak ditemukan"
        description="Pilih penjual lain di daftar chat."
        className="flex-1 content-center bg-background"
      />
    </>
  );
}
