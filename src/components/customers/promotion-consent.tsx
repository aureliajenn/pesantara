"use client";

import { useOptimistic, useState, useTransition } from "react";
import { saveConsent } from "@/app/(sales)/pelanggan/actions";
import { Alert } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { formatDate } from "@/lib/format";
import type { PromotionConsent } from "@/lib/types";

type PromotionConsentSwitchProps = {
  customerId: string;
  customerName: string;
  accepts: boolean;
  consent: PromotionConsent | null;
};

export function PromotionConsentSwitch({
  customerId,
  customerName,
  accepts,
  consent,
}: PromotionConsentSwitchProps) {
  const [shown, setShown] = useOptimistic(accepts);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function change(next: boolean) {
    setFailed(false);
    startTransition(async () => {
      setShown(next);
      try {
        await saveConsent({ customerId, accepts: next });
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <div className="grid gap-3">
      <Switch
        label={`${customerName} boleh dikirimi promosi`}
        hint={
          consent
            ? `${consent.source}, ${formatDate(consent.recordedAt)}`
            : "Belum pernah diubah"
        }
        checked={shown}
        disabled={pending}
        onChange={(event) => change(event.target.checked)}
      />
      {failed && (
        <Alert tone="danger">Izin belum tersimpan. Periksa koneksi, lalu coba lagi.</Alert>
      )}
    </div>
  );
}
