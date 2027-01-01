"use client";

import { useState, useTransition } from "react";
import { skipReply } from "@/app/(sales)/chat/actions";
import { TrashIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { OrderReply } from "@/lib/types";

type OrderReplyCardProps = {
  reply: OrderReply;
  customerId: string;
  onSend: (text: string, offerSkus: string[]) => void;
};

export function OrderReplyCard({ reply, customerId, onSend }: OrderReplyCardProps) {
  const [removedSkus, setRemovedSkus] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const offers = reply.offers.filter((offer) => !removedSkus.includes(offer.sku));

  function send() {
    const text = [reply.body, ...offers.map((offer) => offer.text)].join("\n\n");
    onSend(text, offers.map((offer) => offer.sku));
  }

  function skip() {
    setFailed(false);
    startTransition(async () => {
      try {
        await skipReply(customerId);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <section
      aria-label="Balasan untuk pelanggan"
      className="mt-2 rounded-panel border border-border-strong bg-surface shadow-sm"
    >
      <div className="grid grid-cols-1 gap-3 p-4 lg:p-5">
        <h3 className="text-heading font-semibold">Balasan untuk pelanggan</h3>
        <p className="rounded-xl bg-background p-4 wrap-anywhere whitespace-pre-line">{reply.body}</p>
        {offers.map((offer) => (
          <div
            key={offer.sku}
            className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 rounded-xl bg-background py-2 pr-2 pl-4"
          >
            <p className="min-w-0 flex-1 basis-60 py-2">{offer.text}</p>
            <Button
              variant="danger"
              leadingIcon={<TrashIcon />}
              disabled={pending}
              aria-label={`Hapus tawaran ${offer.itemName}`}
              onClick={() => setRemovedSkus((current) => [...current, offer.sku])}
            >
              Hapus tawaran
            </Button>
          </div>
        ))}
        {failed && <Alert tone="danger">Pilihan belum tersimpan. Coba lagi.</Alert>}
      </div>
      <div className="grid gap-2 border-t border-border-strong p-3 md:grid-cols-[minmax(0,1fr)_auto] lg:px-5">
        <Button variant="primary" data-autofocus disabled={pending} onClick={send}>
          Kirim balasan
        </Button>
        <Button loading={pending} onClick={skip}>
          Tidak membalas
        </Button>
      </div>
    </section>
  );
}
