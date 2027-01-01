import { ConversationHeader } from "@/components/chat/conversation-header";
import { LoadingState } from "@/components/ui/states";

export default function CustomerLoading() {
  return (
    <>
      <ConversationHeader backHref="/pelanggan" backLabel="Kembali ke daftar pelanggan" />
      <LoadingState label="Memuat data toko…" className="flex-1 bg-background p-4 lg:p-6" />
    </>
  );
}
