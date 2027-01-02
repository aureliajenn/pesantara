"use client";

import { useEffect, useRef, useState } from "react";
import { openChat, sendApprovedReply, sendDraft, sendReply } from "@/app/(sales)/chat/actions";
import { AnswerCard, ManualCard } from "@/components/chat/answer-card";
import { ChangeCard } from "@/components/chat/change-card";
import { DaySeparator } from "@/components/chat/day-separator";
import { MessageBubble } from "@/components/chat/message-bubble";
import { OrderCard } from "@/components/chat/order-card";
import { OrderOutcome } from "@/components/chat/order-outcome";
import { OrderReplyCard } from "@/components/chat/order-reply-card";
import { FailedCard, ProcessingCard } from "@/components/chat/processing-card";
import { QuestionCard, WaitingCard } from "@/components/chat/question-card";
import { ReplyBox } from "@/components/chat/reply-box";
import { REQUEST_STATUS } from "@/components/chat/request-labels";
import { StaleDraft } from "@/components/chat/stale-draft";
import { useNotice } from "@/components/layout/notice";
import { EmptyState } from "@/components/ui/states";
import { useOutbox } from "@/hooks/use-outbox";
import { groupByDay } from "@/lib/group-by-day";
import type {
  Conversation as ConversationData,
  Message,
  OrderOutcome as OrderOutcomeData,
  OrderReply,
} from "@/lib/types";

type TimelineItem =
  | { type: "message"; id: string; at: string; message: Message }
  | { type: "outcome"; id: string; at: string; outcome: OrderOutcomeData };

// Drafts come from a card: a question or an answer, or the reply for an approved order.
type Outgoing = {
  draft?:
    { kind: "question" | "answer" } | { kind: "orderReply"; body: string; offerSkus: string[] };
};

// Space kept above a tall card so the latest messages stay visible.
const CARD_TOP_GAP = 150;

function messageItem(message: Message): TimelineItem {
  return { type: "message", id: message.id, at: message.createdAt, message };
}

function textDraft(body: string): OrderReply {
  return { body, orderTotal: 0, offers: [] };
}

export function Conversation({ conversation }: { conversation: ConversationData }) {
  const { customerId, customerName, discountPercent, unreadCount } = conversation;
  const { orderCard, changeCard, outcomes, staleDrafts, status } = conversation;
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const { showNotice } = useNotice();
  const outbox = useOutbox<Outgoing>("SALES", conversation.messages, async (message) => {
    const target = { customerId, messageId: message.id };
    if (message.draft?.kind === "orderReply") {
      const { body, offerSkus } = message.draft;
      await sendApprovedReply({ ...target, body, offerSkus });
    } else if (message.draft) {
      await sendDraft({ ...target, text: message.text });
    } else {
      await sendReply({ ...target, text: message.text });
    }
    const subject = message.draft?.kind === "question" ? "Pesan" : "Balasan";
    showNotice(`${subject} terkirim ke ${customerName}.`);
  });
  const [text, setText] = useState("");
  const [editedDraft, setEditedDraft] = useState<OrderReply | null>(null);

  const { unsaved } = outbox;
  const messageCount = conversation.messages.length + unsaved.length;
  const timeline = [
    ...conversation.messages.map(messageItem),
    ...outcomes.map((outcome): TimelineItem => ({
      type: "outcome",
      id: `outcome-${outcome.closedAt}`,
      at: outcome.closedAt,
      outcome,
    })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  timeline.push(...unsaved.map(messageItem));
  const sendingDraft = unsaved.some((message) => message.draft);
  const question = sendingDraft ? null : conversation.questionCard;
  const answer = sendingDraft ? null : conversation.answerCard;
  const cardText = question?.question ?? answer?.answer ?? null;
  const orderReply = sendingDraft ? null : conversation.orderReply;
  const draftReply = cardText || orderReply ? editedDraft : null;
  const draftWords = orderCard?.lines.flatMap((line) => line.customerWords ?? []) ?? [];
  const openCard = findOpenCard();
  const previousCard = useRef(openCard);
  const failedCount = unsaved.filter(({ deliveryStatus }) => deliveryStatus === "FAILED").length;

  function findOpenCard() {
    if (status === "PROCESSING" || status === "FAILED" || status === "WAITING_CUSTOMER") {
      return status;
    }
    if (changeCard) return "change";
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

  function sendDrafted({ body, offers }: OrderReply) {
    outbox.send([body, ...offers.map((offer) => offer.text)].join("\n\n"), {
      draft: cardText
        ? { kind: question ? "question" : "answer" }
        : { kind: "orderReply", body, offerSkus: offers.map((offer) => offer.sku) },
    });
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
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background pb-15.5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        {messageCount ? (
          <div className="mx-auto flex min-h-full max-w-220 flex-col justify-end gap-2 px-4 py-4 lg:px-6">
            <div role="log" aria-label="Pesan" className="grid grid-cols-1 gap-2">
              {groupByDay(timeline).map((group) => (
                <div key={group.day} className="grid grid-cols-1 gap-2">
                  <DaySeparator day={group.day} />
                  {group.items.map((item) =>
                    item.type === "outcome" ? (
                      <OrderOutcome
                        key={item.id}
                        outcome={item.outcome}
                        latest={openCard === null && item.outcome === outcomes.at(-1)}
                      />
                    ) : (
                      <MessageBubble
                        key={item.id}
                        message={item.message}
                        otherName={customerName}
                        highlights={draftWords}
                        onRetry={() => outbox.retry(item.id)}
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
                    onSend={() => sendDrafted(textDraft(question.question))}
                    onEdit={() => setEditedDraft(textDraft(question.question))}
                  />
                )}
                {openCard === "answer" && answer && (
                  <AnswerCard
                    card={answer}
                    customerId={customerId}
                    onSend={() => sendDrafted(textDraft(answer.answer ?? ""))}
                    onEdit={() => setEditedDraft(textDraft(answer.answer ?? ""))}
                  />
                )}
                {openCard === "manual" && conversation.manualReason && (
                  <ManualCard reason={conversation.manualReason} customerId={customerId} />
                )}
                {changeCard && (
                  <ChangeCard key={changeCard.revision} card={changeCard} customerId={customerId} />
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
            orderTotal: cardText ? null : draftReply.orderTotal,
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
          label="Tulis balasan sendiri"
          text={text}
          onTextChange={setText}
          onSend={() => {
            outbox.send(text.trim(), {});
            setText("");
          }}
        />
      )}
    </>
  );
}
