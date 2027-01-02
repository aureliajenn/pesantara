"use client";

import { useState } from "react";
import { approveOrderChange } from "@/app/(sales)/chat/actions";
import { CardHeading } from "@/components/chat/card-heading";
import { CardStatus } from "@/components/chat/card-status";
import { DraftActions } from "@/components/chat/draft-actions";
import { FactList } from "@/components/chat/fact-list";
import { WarningIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { TextField } from "@/components/ui/text-field";
import type { ChangeCard as ChangeCardData } from "@/lib/types";

const TEXT: Record<ChangeCardData["type"], { title: string; approve: string; note: string }> = {
  CANCEL: {
    title: "Minta batalkan pesanan",
    approve: "Batalkan pesanan",
    note: "Bukan batal, tapi jadi 5",
  },
  CHANGE: { title: "Minta ubah pesanan", approve: "Ubah pesanan", note: "Jadi 5, bukan 8" },
  WITHDRAW: {
    title: "Batal memesan",
    approve: "Tutup draf",
    note: "Hanya bedcover yang batal",
  },
};

export function ChangeCard({ card, customerId }: { card: ChangeCardData; customerId: string }) {
  const { type, facts, blockedReason, revision } = card;
  const { title, approve, note } = TEXT[type];
  const [reason, setReason] = useState("Pelanggan minta batal lewat chat");

  return (
    <section
      aria-label={title}
      className="mt-2 overflow-clip rounded-panel border border-border-strong bg-surface shadow-sm"
    >
      <CardStatus icon={<WarningIcon className="text-warning" />}>Perlu keputusan Anda</CardStatus>
      <div className="grid grid-cols-1 gap-4 p-4 lg:p-5">
        <CardHeading title={title} customerId={customerId} label="ORDER" />
        {facts.length > 0 && <FactList facts={facts} />}
        {blockedReason && <Alert tone="warning">{blockedReason}</Alert>}
        {type === "CANCEL" && !blockedReason && (
          <TextField
            label="Alasan membatalkan (wajib)"
            maxLength={200}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        )}
      </div>
      <DraftActions
        customerId={customerId}
        primary={{
          label: approve,
          disabled: blockedReason !== null || !reason.trim(),
          onClick: () => approveOrderChange({ customerId, revision, reason }),
        }}
        notePlaceholder={note}
      />
    </section>
  );
}
