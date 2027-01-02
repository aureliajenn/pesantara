"use client";

import { useState, useTransition } from "react";
import { changeLabel } from "@/app/(sales)/chat/actions";
import { REQUEST_LABEL } from "@/components/chat/request-labels";
import { ChevronDownIcon } from "@/components/icons";
import { useNotice } from "@/components/layout/notice";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { RequestLabel } from "@/lib/types";

type CardHeadingProps = {
  title: string;
  customerId: string;
  label: RequestLabel;
};

export function CardHeading({ title, customerId, label }: CardHeadingProps) {
  const [nextLabel, setNextLabel] = useState(label);
  const [failed, setFailed] = useState(false);
  const { showNotice } = useNotice();
  const [pending, startTransition] = useTransition();

  function confirm() {
    setFailed(false);
    startTransition(async () => {
      try {
        await changeLabel({ customerId, label: nextLabel });
        showNotice(`Jenis chat diubah menjadi ${REQUEST_LABEL[nextLabel].text}.`);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h3 className="text-emphasis font-semibold">{title}</h3>
        <span className="relative">
          <select
            aria-label="Jenis chat"
            value={nextLabel}
            disabled={pending}
            onChange={(event) => {
              setFailed(false);
              setNextLabel(event.target.value as RequestLabel);
            }}
            className="min-h-11 cursor-pointer appearance-none rounded-full border border-border-control bg-surface pr-8 pl-3 text-input font-semibold text-foreground-soft focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary lg:min-h-7 lg:text-small"
          >
            {Object.entries(REQUEST_LABEL).map(([value, { text }]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute inset-y-0 right-2.5 my-auto size-3.5 text-muted" />
        </span>
      </div>
      {nextLabel !== label && (
        <Alert
          tone={failed ? "danger" : "info"}
          action={
            <div className="flex gap-2">
              <Button disabled={pending} onClick={() => setNextLabel(label)}>
                Batal
              </Button>
              <Button variant="primary" loading={pending} onClick={confirm}>
                Ubah jenis
              </Button>
            </div>
          }
        >
          {failed
            ? "Jenis chat belum berubah. Coba lagi."
            : `Ubah menjadi ${REQUEST_LABEL[nextLabel].text}? Draf ini akan diganti.`}
        </Alert>
      )}
    </div>
  );
}
