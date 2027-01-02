import { closeChat } from "@/app/(sales)/chat/actions";
import { CardHeading } from "@/components/chat/card-heading";
import { CardStatus } from "@/components/chat/card-status";
import { DraftActions } from "@/components/chat/draft-actions";
import { FactList } from "@/components/chat/fact-list";
import { CheckIcon, WarningIcon } from "@/components/icons";
import { useNotice } from "@/components/layout/notice";
import { Alert } from "@/components/ui/alert";
import type { AnswerCard as AnswerCardData } from "@/lib/types";

const CARD_CLASS =
  "mt-2 overflow-clip rounded-panel border border-border-strong bg-surface shadow-sm";

type AnswerCardProps = {
  card: AnswerCardData;
  customerId: string;
  onSend: () => void;
  onEdit: () => void;
};

export function AnswerCard({ card, customerId, onSend, onEdit }: AnswerCardProps) {
  const { showNotice } = useNotice();
  const { title, facts, missing, answer, replyNeeded } = card;

  return (
    <section aria-label="Draf jawaban" className={CARD_CLASS}>
      {answer ? (
        <CardStatus icon={<CheckIcon className="text-success" />}>Draf siap dicek</CardStatus>
      ) : (
        <CardStatus icon={<WarningIcon className="text-warning" />}>
          Perlu dijawab sendiri
        </CardStatus>
      )}
      <div className="grid grid-cols-1 gap-4 p-4 lg:p-5">
        <CardHeading title={title} customerId={customerId} label="QUESTION" />
        {facts.length > 0 && <FactList facts={facts} />}
        {missing && (
          <Alert tone="warning" title="Data tidak ditemukan">
            {missing} Tulis balasan sendiri, atau minta agent mengulang dengan catatan.
          </Alert>
        )}
        {!replyNeeded && <Alert title="Tidak perlu dibalas" />}
        {answer && (
          <div className="grid grid-cols-1 gap-2">
            <h4 className="font-semibold">Jawaban yang akan dikirim</h4>
            <p className="rounded-xl bg-background p-4 wrap-anywhere whitespace-pre-line">
              {answer}
            </p>
          </div>
        )}
      </div>
      <DraftActions
        customerId={customerId}
        primary={
          replyNeeded
            ? answer
              ? { label: "Kirim jawaban", onClick: onSend }
              : undefined
            : {
                label: "Tutup tanpa balasan",
                onClick: async () => {
                  await closeChat(customerId);
                  showNotice("Chat ditutup.");
                },
              }
        }
        secondary={replyNeeded ? undefined : { label: "Kirim jawaban", onClick: onSend }}
        edit={answer ? { label: "Ubah lalu kirim", onClick: onEdit } : undefined}
        notePlaceholder="Dia tanya harga yang queen"
      />
    </section>
  );
}

export function ManualCard({ reason, customerId }: { reason: string; customerId: string }) {
  return (
    <section aria-label="Perlu ditangani langsung" className={CARD_CLASS}>
      <CardStatus icon={<WarningIcon className="text-warning" />}>
        Perlu ditangani langsung
      </CardStatus>
      <div className="grid grid-cols-1 gap-4 p-4 lg:p-5">
        <CardHeading title="Tidak ada draf AI" customerId={customerId} label="MANUAL" />
        <Alert tone="warning">{reason}</Alert>
        <p className="text-foreground-soft">Balas pelanggan lewat kotak di bawah.</p>
      </div>
      <DraftActions customerId={customerId} />
    </section>
  );
}
