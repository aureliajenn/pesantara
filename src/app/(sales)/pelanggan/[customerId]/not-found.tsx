import { ConversationHeader } from "@/components/chat/conversation-header";
import { EmptyState } from "@/components/ui/states";

export default function CustomerNotFound() {
  return (
    <>
      <ConversationHeader backHref="/pelanggan" backLabel="Kembali ke daftar pelanggan" />
      <EmptyState
        title="Toko tidak ditemukan"
        description="Pilih toko lain di daftar pelanggan."
        className="flex-1 content-center bg-background"
      />
    </>
  );
}
