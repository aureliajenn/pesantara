"use client";

import { useState, useTransition } from "react";
import { retryProcessing } from "@/app/(sales)/chat/actions";
import { CardStatus } from "@/components/chat/card-status";
import { ErrorIcon, LoaderIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/states";

const CARD_CLASS =
  "mt-2 overflow-clip rounded-panel border border-border-strong bg-surface shadow-sm";

export function ProcessingCard() {
  return (
    <section aria-label="Draf sedang disiapkan" className={CARD_CLASS}>
      <CardStatus icon={<LoaderIcon className="animate-spin text-foreground-soft" />}>
        Sedang diproses
      </CardStatus>
      <LoadingState label="Chat sedang dibaca dan drafnya disiapkan." className="p-4 lg:p-5" />
    </section>
  );
}

export function FailedCard({ customerId }: { customerId: string }) {
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function retry() {
    setFailed(false);
    startTransition(async () => {
      try {
        await retryProcessing(customerId);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <section aria-label="Chat gagal diproses" className={CARD_CLASS}>
      <CardStatus icon={<ErrorIcon className="text-danger" />}>Gagal diproses</CardStatus>
      <div className="grid justify-items-start gap-3 p-4 lg:p-5">
        <div>
          <h3 className="text-heading font-semibold">Chat belum berhasil dibaca</h3>
          <p className="text-foreground-soft">Coba proses ulang, atau balas sendiri.</p>
        </div>
        {failed && (
          <Alert tone="danger" className="w-full">
            Permintaan belum terkirim. Coba lagi.
          </Alert>
        )}
        <Button variant="primary" loading={pending} onClick={retry}>
          Proses ulang
        </Button>
      </div>
    </section>
  );
}
