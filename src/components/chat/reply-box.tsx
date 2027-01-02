"use client";

import { useEffect, useRef, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import { ReplyOffer } from "@/components/chat/reply-offer";
import { EditIcon, SendIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { hasDifferentTotal } from "@/lib/reply-total";
import type { OrderReply } from "@/lib/types";

type ReplyBoxProps = {
  text: string;
  onTextChange: (text: string) => void;
  onSend: () => void;
  label?: string;
  placeholder?: string;
  textRef?: RefObject<HTMLTextAreaElement | null>;
  className?: string;
  // Set while sales edits a drafted reply or question.
  draft?: {
    title: string;
    offers: OrderReply["offers"];
    orderTotal: number | null;
    onRemoveOffer: (sku: string) => void;
    onCancel: () => void;
  };
};

export function ReplyBox({
  text,
  onTextChange,
  onSend,
  label = "Tulis balasan",
  placeholder = label,
  textRef: givenTextRef,
  className = "",
  draft,
}: ReplyBoxProps) {
  const ownTextRef = useRef<HTMLTextAreaElement>(null);
  const textRef = givenTextRef ?? ownTextRef;
  const editingDraft = draft !== undefined;
  const orderTotal = draft?.orderTotal ?? null;

  useEffect(() => {
    if (editingDraft) textRef.current?.focus();
  }, [editingDraft, textRef]);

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
      className={`relative z-1 mx-2 -mt-16 mb-2 grid max-h-[70dvh] shrink-0 gap-2 overflow-y-auto rounded-3xl bg-linear-to-b from-surface/90 to-surface/70 p-2 shadow-float backdrop-blur-xl lg:mx-4 lg:mb-3 ${className}`}
    >
      {draft && (
        <>
          <div className="flex items-center justify-between gap-3 pl-3">
            <p className="flex items-center gap-2 font-semibold text-link-strong">
              <EditIcon className="size-4" />
              {draft.title}
            </p>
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
          aria-label={label}
          placeholder={placeholder}
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={handleKeyDown}
          className={`field-sizing-content min-h-11 min-w-0 flex-1 resize-none rounded-[1.375rem] bg-[#f3f7fc] px-4 py-2.5 text-input placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary lg:min-h-9.5 ${editingDraft ? "max-h-60" : "max-h-33"}`}
        />
        <Button
          type="submit"
          variant="primary"
          iconOnly
          aria-label="Kirim"
          className="lg:size-9"
          disabled={!text.trim()}
        >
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
