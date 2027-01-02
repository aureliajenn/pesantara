"use client";

import { useOptimistic, useState, useTransition } from "react";
import { saveConsent } from "@/app/(sales)/pelanggan/actions";
import { CheckIcon, CloseIcon } from "@/components/icons";
import { useNotice } from "@/components/layout/notice";
import { Button } from "@/components/ui/button";
import { StatusText } from "@/components/ui/status-text";

export function PromotionConsentStatus({ accepts }: { accepts: boolean }) {
  return accepts ? (
    <StatusText text="Bersedia menerima promosi" Icon={CheckIcon} color="text-success" />
  ) : (
    <StatusText text="Tidak menerima promosi" Icon={CloseIcon} color="text-foreground-soft" />
  );
}

type PromotionConsentButtonProps = { customerId: string; customerName: string; accepts: boolean };

export function PromotionConsentButton({
  customerId,
  customerName,
  accepts,
}: PromotionConsentButtonProps) {
  const { showNotice } = useNotice();
  const [shown, setShown] = useOptimistic(accepts);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const label = shown ? "Catat berhenti" : "Catat bersedia";

  function change() {
    setFailed(false);
    startTransition(async () => {
      setShown(!accepts);
      try {
        await saveConsent({ customerId, accepts: !accepts });
        showNotice(
          accepts
            ? `${customerName} tidak akan dikirimi promosi lagi.`
            : `${customerName} bisa dikirimi promosi lagi.`,
        );
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <div className="grid justify-items-start gap-1">
      <Button aria-label={`${label}, ${customerName}`} disabled={pending} onClick={change}>
        {label}
      </Button>
      {failed && (
        <p role="alert" className="text-small text-danger">
          Belum tersimpan. Coba lagi.
        </p>
      )}
    </div>
  );
}
