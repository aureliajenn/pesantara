"use client";

import { ConversationHeader } from "@/components/chat/conversation-header";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";

export default function ConversationError({ retry }: { retry: () => void }) {
  return (
    <>
      <ConversationHeader />
      <ErrorState
        title="Percakapan gagal dimuat"
        description="Pesan yang sudah terkirim tetap tersimpan. Periksa koneksi internet, lalu muat ulang."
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
