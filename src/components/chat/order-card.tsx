"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { approve } from "@/app/(sales)/chat/actions";
import { CardHeading } from "@/components/chat/card-heading";
import { CardStatus } from "@/components/chat/card-status";
import { DraftActions } from "@/components/chat/draft-actions";
import {
  Detail,
  LineItem,
  OfferItem,
  OfferList,
  OrderTotals,
} from "@/components/chat/order-card-parts";
import { OrderEditForm } from "@/components/chat/order-edit-form";
import { useNotice } from "@/components/layout/notice";
import { CheckIcon, PromotionIcon } from "@/components/icons";
import { StatusBadge } from "@/components/ui/status-badge";
import { Switch } from "@/components/ui/switch";
import { formatRupiah } from "@/lib/format";
import type { OrderCard as OrderCardData } from "@/lib/types";

type OrderCardProps = {
  card: OrderCardData;
  customerId: string;
  customerName: string;
  discountPercent: number;
};

export function OrderCard({ card, customerId, customerName, discountPercent }: OrderCardProps) {
  const [rememberTerm, setRememberTerm] = useState(false);
  const [editing, setEditing] = useState(false);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const { showNotice } = useNotice();
  const { offers, termToRemember } = card;

  function closeEdit() {
    flushSync(() => setEditing(false));
    editButtonRef.current?.focus();
  }

  if (editing) {
    return (
      <OrderEditForm
        card={card}
        customerId={customerId}
        customerName={customerName}
        discountPercent={discountPercent}
        rememberTerm={rememberTerm}
        onRememberTermChange={setRememberTerm}
        onClose={closeEdit}
      />
    );
  }

  return (
    <section
      aria-label="Draf pesanan"
      className="mt-2 overflow-clip rounded-panel border border-border-strong bg-surface shadow-[0_4px_16px_rgb(70_120_190/0.08)]"
    >
      <CardStatus icon={<CheckIcon className="text-success" />}>Draf siap dicek</CardStatus>
      <div className="grid grid-cols-1 gap-5 p-4 lg:p-5">
        <div className="grid grid-cols-1 gap-4">
          <CardHeading title="Rincian pesanan" customerId={customerId} label="ORDER" />
          {card.fromPromotion && (
            <StatusBadge tone="info" icon={<PromotionIcon />}>
              Dari promosi
            </StatusBadge>
          )}
          <ul className="grid grid-cols-1 gap-4">
            {card.lines.map((line) => (
              <LineItem key={line.id} line={line} />
            ))}
          </ul>
          {card.note && (
            <dl>
              <Detail label="Catatan">{card.note}</Detail>
            </dl>
          )}
          <OrderTotals card={card} customerName={customerName} discountPercent={discountPercent} />
        </div>
        {offers.length > 0 && (
          <OfferList>
            {offers.map((offer) => (
              <OfferItem key={offer.sku} offer={offer} />
            ))}
          </OfferList>
        )}
        {termToRemember && (
          <Switch
            label={`Ingat “${termToRemember.term}” sebagai sebutan ${customerName} untuk ${termToRemember.productName}`}
            checked={rememberTerm}
            onChange={(event) => setRememberTerm(event.target.checked)}
          />
        )}
      </div>
      <DraftActions
        customerId={customerId}
        primary={{
          label: `Setujui pesanan, ${formatRupiah(card.total)}`,
          disabled: card.lines.some((line) => line.quantity < 1),
          onClick: async () => {
            const orderNumber = await approve({
              customerId,
              revision: card.revision,
              rememberTerm,
            });
            if (orderNumber) showNotice(`Pesanan ${orderNumber} dibuat.`);
            return orderNumber !== null;
          },
        }}
        edit={{ label: "Ubah pesanan", onClick: () => setEditing(true) }}
        editButtonRef={editButtonRef}
        notePlaceholder="Dia minta yang queen, bukan king"
      />
    </section>
  );
}
