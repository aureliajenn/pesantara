import { ConversationHeader } from "@/components/chat/conversation-header";

export default function SellerLoading() {
  return (
    <>
      <ConversationHeader backHref="/agen" backLabel="Kembali ke daftar penjual" />
      <div role="status" className="grid flex-1 content-center gap-3 bg-background p-6">
        <p className="text-muted">Memuat percakapan…</p>
        <div className="grid animate-pulse gap-3" aria-hidden="true">
          <div className="h-12 w-1/2 rounded-2xl bg-border" />
          <div className="h-18 w-3/5 justify-self-end rounded-2xl bg-border" />
          <div className="h-12 w-1/3 rounded-2xl bg-border" />
        </div>
      </div>
    </>
  );
}
