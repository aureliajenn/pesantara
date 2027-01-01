"use client";

import { ConversationHeader } from "@/components/chat/conversation-header";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";

export default function CustomerError({ retry }: { retry: () => void }) {
  return (
    <>
      <ConversationHeader backHref="/pelanggan" backLabel="Kembali ke daftar pelanggan" />
      <ErrorState
        title="Data toko gagal dimuat"
        description="Periksa koneksi internet, lalu muat ulang."
        action={
          <Button variant="primary" onClick={() => retry()}>
            Muat ulang
          </Button>
        }
        className="flex-1 content-center bg-background"
      />
    </>
  );
}
