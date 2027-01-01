"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { openChat, sendApprovedReply, sendDraft, sendReply } from "@/app/(sales)/chat/actions";
import { AnswerCard, ManualCard } from "@/components/chat/answer-card";
import { MessageBubble } from "@/components/chat/message-bubble";
import { OrderCard } from "@/components/chat/order-card";
import { OrderOutcome } from "@/components/chat/order-outcome";
import { OrderReplyCard } from "@/components/chat/order-reply-card";
import { FailedCard, ProcessingCard } from "@/components/chat/processing-card";
import { QuestionCard, WaitingCard } from "@/components/chat/question-card";
import { ReplyBox } from "@/components/chat/reply-box";
import { REQUEST_STATUS } from "@/components/chat/request-labels";
import { StaleDraft } from "@/components/chat/stale-draft";
import { EmptyState } from "@/components/ui/states";
import { formatChatDay } from "@/lib/format";
import type {
  Conversation as ConversationData,
  DeliveryStatus,
  Message,
  OrderOutcome as OrderOutcomeData,
  OrderReply,
} from "@/lib/types";

type TimelineItem =
  | { type: "message"; id: string; at: string; message: Message }
  | { type: "outcome"; id: string; at: string; outcome: OrderOutcomeData };

// Drafts come from a card: a question or an answer, or the reply for an approved order.
type Outgoing = Message & {
  draft?: { kind: "card" } | { kind: "orderReply"; body: string; offerSkus: string[] };
};

// Space kept above a tall card so the latest messages stay visible.
const CARD_TOP_GAP = 150;
const PROCESSING_CHECK_MS = 3000;

function messageItem(message: Message): TimelineItem {
  return { type: "message", id: message.id, at: message.createdAt, message };
}

function groupByDay(items: TimelineItem[]) {
  const groups: { day: string; items: TimelineItem[] }[] = [];
  for (const item of items) {
    const day = formatChatDay(item.at);
    const group = groups.at(-1);
    if (group?.day === day) group.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
}

export function Conversation({ conversation }: { conversation: ConversationData }) {
  const { customerId, customerName, discountPercent, unreadCount } = conversation;
  const { orderCard, orderOutcome, staleDrafts, status } = conversation;
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [outbox, setOutbox] = useState<Outgoing[]>([]);
  const [text, setText] = useState("");
  const [editedDraft, setEditedDraft] = useState<OrderReply | null>(null);

  const savedIds = new Set(conversation.messages.map((message) => message.id));
  const unsaved = outbox.filter((message) => !savedIds.has(message.id));
  const messages = [...conversation.messages, ...unsaved];
  const messageCount = messages.length;
  const timeline = conversation.messages.map(messageItem);
  if (orderOutcome) {
    timeline.push({
      type: "outcome",
      id: "order-outcome",
      at: orderOutcome.closedAt,
      outcome: orderOutcome,
    });
    timeline.sort((a, b) => a.at.localeCompare(b.at));
  }
  timeline.push(...unsaved.map(messageItem));
  const sendingDraft = unsaved.some((message) => message.draft);
  const question = sendingDraft ? null : conversation.questionCard;
  const answer = sendingDraft ? null : conversation.answerCard;
  const cardText = question?.question ?? answer?.answer ?? null;
  const orderReply = sendingDraft ? null : conversation.orderReply;
  const draftReply = cardText || orderReply ? editedDraft : null;
  const openCard = findOpenCard();
  const previousCard = useRef(openCard);
  const failedCount = messages.filter((message) => message.deliveryStatus === "FAILED").length;

  function findOpenCard() {
    if (status === "PROCESSING" || status === "FAILED" || status === "WAITING_CUSTOMER") {
      return status;
    }
    if (orderCard) return "order";
    if (draftReply) return "draft";
    if (question) return "question";
    if (answer) return "answer";
    if (conversation.manualReason) return "manual";
    return orderReply ? "reply" : null;
  }

  useEffect(() => {
    if (unreadCount > 0) openChat(customerId).catch(() => {});
  }, [customerId, unreadCount]);

  useEffect(() => {
    if (status !== "PROCESSING") return;
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, PROCESSING_CHECK_MS);
    return () => clearInterval(timer);
  }, [status, router]);

  useEffect(() => {
    const area = scrollRef.current;
    if (!area) return;
    const card = cardRef.current;
    const cardTop = card
      ? card.getBoundingClientRect().top - area.getBoundingClientRect().top + area.scrollTop
      : Infinity;
    area.scrollTo({ top: Math.min(cardTop - CARD_TOP_GAP, area.scrollHeight) });
  }, [messageCount, failedCount, openCard]);

  useEffect(() => {
    if (previousCard.current === openCard) return;
    const finishedProcessing = previousCard.current === "PROCESSING";
    previousCard.current = openCard;
    // Only move focus when the focused button disappeared with the previous card.
    if (finishedProcessing || openCard === "draft") return;
    if (document.activeElement !== document.body) return;
    const nextButton = cardRef.current?.querySelector<HTMLElement>("[data-autofocus]");
    (nextButton ?? scrollRef.current)?.focus({ preventScroll: true });
  }, [openCard]);

  function setDelivery(messageId: string, deliveryStatus: DeliveryStatus) {
    setOutbox((current) =>
      current.map((message) =>
        message.id === messageId ? { ...message, deliveryStatus } : message,
      ),
    );
  }

  async function deliver(message: Outgoing) {
    setDelivery(message.id, "PENDING");
    try {
      if (message.draft?.kind === "orderReply") {
        const { body, offerSkus } = message.draft;
        await sendApprovedReply({ customerId, messageId: message.id, body, offerSkus });
      } else if (message.draft) {
        await sendDraft({ customerId, messageId: message.id, text: message.text });
      } else {
        await sendReply({ customerId, messageId: message.id, text: message.text });
      }
      setDelivery(message.id, "SENT");
    } catch {
      setDelivery(message.id, "FAILED");
    }
  }

  function send(text: string, draft?: Outgoing["draft"]) {
    const message: Outgoing = {
      id: `reply-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      sender: "SALES",
      text,
      createdAt: new Date().toISOString(),
      deliveryStatus: "PENDING",
      draft,
    };
    setOutbox((current) => [...current, message]);
    void deliver(message);
  }

  function sendDrafted({ body, offers }: OrderReply) {
    send(
      [body, ...offers.map((offer) => offer.text)].join("\n\n"),
      cardText
        ? { kind: "card" }
        : { kind: "orderReply", body, offerSkus: offers.map((offer) => offer.sku) },
    );
    setEditedDraft(null);
  }

  return (
    <>
      <p role="status" className="sr-only">
        {REQUEST_STATUS[status].text}
      </p>
      <div
        ref={scrollRef}
        role="region"
        aria-label="Isi chat"
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        {messageCount ? (
          <div className="mx-auto flex min-h-full max-w-220 flex-col justify-end gap-2 px-4 py-4 lg:px-6">
            <div role="log" aria-label="Pesan" className="grid grid-cols-1 gap-2">
              {groupByDay(timeline).map((group) => (
                <div key={group.day} className="grid grid-cols-1 gap-2">
                  <p className="mt-2 mb-1 justify-self-center rounded-full bg-border px-4 py-1 text-small font-medium text-foreground-soft">
                    {group.day}
                  </p>
                  {group.items.map((item) =>
                    item.type === "outcome" ? (
                      <OrderOutcome key={item.id} outcome={item.outcome} />
                    ) : (
                      <MessageBubble
                        key={item.id}
                        message={item.message}
                        customerName={customerName}
                        onRetry={() => void deliver(item.message)}
                      />
                    ),
                  )}
                </div>
              ))}
            </div>
            {openCard && openCard !== "draft" && openCard !== "reply" && (
              <div ref={cardRef}>
                {staleDrafts.map((draft) => (
                  <StaleDraft key={draft.id} draft={draft} />
                ))}
                {openCard === "PROCESSING" && <ProcessingCard />}
                {openCard === "FAILED" && <FailedCard customerId={customerId} />}
                {openCard === "WAITING_CUSTOMER" && <WaitingCard customerId={customerId} />}
                {openCard === "question" && question && (
                  <QuestionCard
                    card={question}
                    customerId={customerId}
                    onSend={() => sendDrafted({ body: question.question, offers: [] })}
                    onEdit={() => setEditedDraft({ body: question.question, offers: [] })}
                  />
                )}
                {openCard === "answer" && answer && (
                  <AnswerCard
                    card={answer}
                    customerId={customerId}
                    onSend={() => sendDrafted({ body: answer.answer ?? "", offers: [] })}
                    onEdit={() => setEditedDraft({ body: answer.answer ?? "", offers: [] })}
                  />
                )}
                {openCard === "manual" && conversation.manualReason && (
                  <ManualCard reason={conversation.manualReason} customerId={customerId} />
                )}
                {orderCard && (
                  <OrderCard
                    card={orderCard}
                    customerId={customerId}
                    customerName={customerName}
                    discountPercent={discountPercent}
                  />
                )}
              </div>
            )}
            {openCard === "reply" && orderReply && (
              <div ref={cardRef}>
                <OrderReplyCard
                  reply={orderReply}
                  customerId={customerId}
                  onSend={(offers) => sendDrafted({ ...orderReply, offers })}
                  onEdit={(offers) => setEditedDraft({ ...orderReply, offers })}
                />
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            title="Belum ada percakapan"
            description="Pesan pelanggan, balasan sales, dan pesan promosi akan muncul di sini."
            className="min-h-full content-center"
          />
        )}
      </div>
      {draftReply ? (
        <ReplyBox
          text={draftReply.body}
          onTextChange={(body) => setEditedDraft({ ...draftReply, body })}
          onSend={() => sendDrafted({ ...draftReply, body: draftReply.body.trim() })}
          draft={{
            title: question ? "Ubah pertanyaan untuk pelanggan" : "Ubah balasan untuk pelanggan",
            offers: draftReply.offers,
            orderTotal: cardText ? null : (orderOutcome?.total ?? null),
            onRemoveOffer: (sku) =>
              setEditedDraft({
                ...draftReply,
                offers: draftReply.offers.filter((offer) => offer.sku !== sku),
              }),
            onCancel: () => setEditedDraft(null),
          }}
        />
      ) : (
        <ReplyBox
          text={text}
          onTextChange={setText}
          onSend={() => {
            send(text.trim());
            setText("");
          }}
        />
      )}
    </>
  );
}
