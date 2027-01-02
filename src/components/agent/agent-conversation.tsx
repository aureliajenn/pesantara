"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { openSeller, sendMessage } from "@/app/agen/actions";
import { AgentOrderCard } from "@/components/agent/agent-order-card";
import { PromotionAnswers } from "@/components/agent/promotion-answers";
import { SellerAvatar } from "@/components/agent/seller-avatar";
import { ConversationHeader } from "@/components/chat/conversation-header";
import { DaySeparator } from "@/components/chat/day-separator";
import { MessageBubble } from "@/components/chat/message-bubble";
import { ReplyBox } from "@/components/chat/reply-box";
import { Button } from "@/components/ui/button";
import { useOutbox } from "@/hooks/use-outbox";
import { groupByDay } from "@/lib/group-by-day";
import type { AgentConversation as AgentConversationData, AgentOrder, Message } from "@/lib/types";

const TOPICS = [
  { label: "Pesan barang", placeholder: "Tulis nama barang, ukuran, jumlah" },
  { label: "Tanya stok", placeholder: "Tulis nama barang dan ukuran" },
  { label: "Tanya harga", placeholder: "Tulis nama barang dan ukuran" },
];
const ORDER_STATUS_QUESTION = "Pesanan saya sudah dikirim?";

type TimelineItem =
  | { type: "message"; id: string; at: string; message: Message }
  | { type: "order"; id: string; at: string; order: AgentOrder };

function messageItem(message: Message): TimelineItem {
  return { type: "message", id: message.id, at: message.createdAt, message };
}

export function AgentConversation({ conversation }: { conversation: AgentConversationData }) {
  const { seller, messages, orders, promotions, unreadCount, shopName, discountPercent } = conversation;
  const scrollRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number] | null>(null);
  const outbox = useOutbox<{ promotionId?: string }>("CUSTOMER", messages, (message) =>
    sendMessage({
      sellerId: seller.id,
      messageId: message.id,
      text: message.text,
      promotionId: message.promotionId,
    }),
  );

  const timeline = [
    ...messages.map(messageItem),
    ...orders.map(
      (order): TimelineItem => ({
        type: "order",
        id: order.orderNumber,
        at: order.orderedAt,
        order,
      }),
    ),
  ].sort((a, b) => a.at.localeCompare(b.at));
  timeline.push(...outbox.unsaved.map(messageItem));
  const itemCount = timeline.length;
  const failedCount = outbox.unsaved.filter(({ deliveryStatus }) => deliveryStatus === "FAILED").length;

  useEffect(() => {
    if (unreadCount > 0) openSeller(seller.id).catch(() => {});
  }, [seller.id, unreadCount]);

  useEffect(() => {
    const area = scrollRef.current;
    area?.scrollTo({ top: area.scrollHeight });
  }, [itemCount, failedCount]);

  return (
    <>
      <ConversationHeader
        title={seller.name}
        detail={`${seller.goods}, ${seller.city}`}
        leading={<SellerAvatar seller={seller} className="size-9" />}
        backHref="/agen"
        backLabel="Kembali ke daftar penjual"
      />
      <div
        ref={scrollRef}
        role="region"
        aria-label="Isi chat"
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        {itemCount ? (
          <div
            role="log"
            aria-label="Pesan"
            className="mx-auto flex min-h-full max-w-190 flex-col justify-end gap-2 p-4 lg:px-6"
          >
            {groupByDay(timeline).map((group) => (
              <div key={group.day} className="grid grid-cols-1 gap-2">
                <DaySeparator day={group.day} />
                {group.items.map((item) =>
                  item.type === "order" ? (
                    <AgentOrderCard
                      key={item.id}
                      order={item.order}
                      shopName={shopName}
                      discountPercent={discountPercent}
                    />
                  ) : (
                    <Fragment key={item.id}>
                      <MessageBubble
                        message={item.message}
                        viewer="CUSTOMER"
                        otherName={seller.name}
                        onRetry={() => outbox.retry(item.id)}
                      />
                      <PromotionAnswers
                        promotion={promotions.find(({ id }) => id === item.message.promotionId)}
                        answering={outbox.unsaved.some(
                          ({ promotionId }) => promotionId === item.message.promotionId,
                        )}
                        onAnswer={(answer, promotionId) => outbox.send(answer, { promotionId })}
                      />
                    </Fragment>
                  ),
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid min-h-full content-center justify-items-center gap-1 p-6 text-center">
            <SellerAvatar seller={seller} className="mb-2 size-14 text-heading" />
            <h2 className="text-heading font-semibold">{seller.name}</h2>
            <p className="text-muted">
              {seller.goods}, {seller.city}
            </p>
          </div>
        )}
      </div>
      <div className="shrink-0 border-t border-border bg-surface">
        <div
          role="group"
          aria-label="Pilihan cepat"
          className="mx-auto flex max-w-190 gap-2 overflow-x-auto px-3 pt-2 [scrollbar-width:none] lg:px-6"
        >
          {TOPICS.map((option) => (
            <Button
              key={option.label}
              aria-pressed={topic === option}
              className="shrink-0 aria-pressed:bg-primary-soft aria-pressed:text-link"
              onClick={() => {
                setTopic(topic === option ? null : option);
                textRef.current?.focus();
              }}
            >
              {option.label}
            </Button>
          ))}
          <Button className="shrink-0" onClick={() => outbox.send(ORDER_STATUS_QUESTION, {})}>
            Status pesanan
          </Button>
        </div>
        <div className="mx-auto max-w-190">
          <ReplyBox
            textRef={textRef}
            label="Tulis pesan"
            placeholder={topic?.placeholder}
            text={text}
            onTextChange={setText}
            onSend={() => {
              outbox.send(text.trim(), {});
              setText("");
              setTopic(null);
            }}
            className="border-t-0"
          />
        </div>
      </div>
    </>
  );
}
