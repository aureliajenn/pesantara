"use client";

import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { ReplyOffer } from "@/components/chat/reply-offer";
import { SendIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { hasDifferentTotal } from "@/lib/reply-total";
import type { OrderReply } from "@/lib/types";

type ReplyBoxProps = {
  text: string;
  onTextChange: (text: string) => void;
  onSend: () => void;
  // Set while sales edits the reply drafted for an approved order.
  draft?: {
    offers: OrderReply["offers"];
    orderTotal: number | null;
    onRemoveOffer: (sku: string) => void;
    onCancel: () => void;
  };
};

export function ReplyBox({ text, onTextChange, onSend, draft }: ReplyBoxProps) {
  const textRef = useRef<HTMLTextAreaElement>(null);
  const editingDraft = draft !== undefined;
  const orderTotal = draft?.orderTotal ?? null;

  useEffect(() => {
    if (editingDraft) textRef.current?.focus();
  }, [editingDraft]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim()) onSend();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (editingDraft) return;
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
  }

  return (
    <form
      onSubmit={submit}
      className="grid max-h-[70dvh] shrink-0 gap-2 overflow-y-auto border-t border-border bg-surface px-3 py-2 lg:px-6 lg:py-3"
    >
      {draft && (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">Ubah balasan untuk pelanggan</p>
            <Button variant="ghost" onClick={draft.onCancel}>
              Batal
            </Button>
          </div>
          {orderTotal !== null && hasDifferentTotal(text, orderTotal) && (
            <Alert tone="warning">
              Total di pesan berbeda dari total pesanan, {formatRupiah(orderTotal)}.
            </Alert>
          )}
        </>
      )}
      <div className="flex items-end gap-2">
        <textarea
          ref={textRef}
          rows={1}
          maxLength={4000}
          aria-label="Tulis balasan"
          placeholder="Tulis balasan"
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={handleKeyDown}
          className={`field-sizing-content min-h-11 min-w-0 flex-1 resize-none rounded-[1.375rem] bg-background px-4 py-2.5 text-input ring-1 ring-border-strong ring-inset placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary lg:min-h-9 lg:rounded-[1.125rem] lg:py-2 ${editingDraft ? "max-h-60" : "max-h-33"}`}
        />
        <Button type="submit" variant="primary" iconOnly aria-label="Kirim" disabled={!text.trim()}>
          <SendIcon />
        </Button>
      </div>
      {draft?.offers.map((offer) => (
        <ReplyOffer
          key={offer.sku}
          offer={offer}
          onRemove={() => {
            draft.onRemoveOffer(offer.sku);
            textRef.current?.focus();
          }}
        />
      ))}
    </form>
  );
}
