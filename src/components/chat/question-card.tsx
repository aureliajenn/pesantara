"use client";

import { useTransition, useState } from "react";
import { closeChat } from "@/app/(sales)/chat/actions";
import { CardHeading } from "@/components/chat/card-heading";
import { CardStatus } from "@/components/chat/card-status";
import { DraftActions } from "@/components/chat/draft-actions";
import { FactList } from "@/components/chat/fact-list";
import { ProcessToggle } from "@/components/chat/process-toggle";
import { CheckIcon, ClockIcon } from "@/components/icons";
import { useNotice } from "@/components/layout/notice";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { QuestionCard as QuestionCardData } from "@/lib/types";

const CARD_CLASS =
  "mt-2 overflow-clip rounded-panel border border-border-strong bg-surface shadow-sm";

type QuestionCardProps = {
  card: QuestionCardData;
  customerId: string;
  onSend: () => void;
  onEdit: () => void;
};

export function QuestionCard({ card, customerId, onSend, onEdit }: QuestionCardProps) {
  return (
    <section aria-label="Draf pertanyaan" className={CARD_CLASS}>
      <CardStatus icon={<CheckIcon className="text-success" />}>Draf siap dicek</CardStatus>
      <div className="grid grid-cols-1 gap-4 p-4 lg:p-5">
        <CardHeading
          title={card.doubt ? "Belum pasti pesan" : "Perlu ditanyakan ke pelanggan"}
          customerId={customerId}
          label="ORDER"
        />
        {card.doubt ? (
          <FactList facts={card.doubt.facts} />
        ) : (
          <ul className="grid list-disc gap-1 pl-5">
            {card.unclear.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <div className="grid grid-cols-1 gap-2">
          <h4 className="font-semibold">Pertanyaan yang akan dikirim</h4>
          <p className="rounded-xl bg-background p-4 wrap-anywhere whitespace-pre-line">
            {card.question}
          </p>
        </div>
      </div>
      <DraftActions
        customerId={customerId}
        primary={{ label: "Kirim pertanyaan", onClick: onSend }}
        edit={{ label: "Ubah lalu kirim", onClick: onEdit }}
        notePlaceholder="Maksudnya yang melati"
      />
    </section>
  );
}

export function WaitingCard({ customerId }: { customerId: string }) {
  const { showNotice } = useNotice();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function close() {
    setFailed(false);
    startTransition(async () => {
      try {
        await closeChat(customerId);
        showNotice("Chat ditutup.");
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <section aria-label="Menunggu balasan pelanggan" className={CARD_CLASS}>
      <div className="flex flex-wrap items-center justify-between gap-2 py-2 pr-3 pl-4 lg:pl-5">
        <p className="flex items-center gap-2 font-semibold">
          <ClockIcon className="size-4.5 text-warning" />
          Menunggu balasan pelanggan
        </p>
        <div className="flex gap-1">
          <ProcessToggle />
          <Button loading={pending} onClick={close}>
            Tutup chat
          </Button>
        </div>
      </div>
      {failed && (
        <Alert tone="danger" className="m-3 mt-0">
          Chat belum ditutup. Coba lagi.
        </Alert>
      )}
    </section>
  );
}
