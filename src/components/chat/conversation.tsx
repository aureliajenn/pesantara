"use client";

import { useEffect, useRef, useState } from "react";
import { openChat, sendReply } from "@/app/(sales)/chat/actions";
import { MessageBubble } from "@/components/chat/message-bubble";
import { ReplyBox } from "@/components/chat/reply-box";
import { EmptyState } from "@/components/ui/states";
import { formatChatDay } from "@/lib/format";
import type { Conversation as ConversationData, DeliveryStatus, Message } from "@/lib/types";

function groupByDay(messages: Message[]) {
  const groups: { day: string; messages: Message[] }[] = [];
  for (const message of messages) {
    const day = formatChatDay(message.createdAt);
    const group = groups.at(-1);
    if (group?.day === day) group.messages.push(message);
    else groups.push({ day, messages: [message] });
  }
  return groups;
}

export function Conversation({ conversation }: { conversation: ConversationData }) {
  const { customerId, customerName, unreadCount } = conversation;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [outbox, setOutbox] = useState<Message[]>([]);

  const savedIds = new Set(conversation.messages.map((message) => message.id));
  const messages = [
    ...conversation.messages,
    ...outbox.filter((message) => !savedIds.has(message.id)),
  ];
  const messageCount = messages.length;
  const failedCount = messages.filter((message) => message.deliveryStatus === "FAILED").length;

  useEffect(() => {
    if (unreadCount > 0) openChat(customerId).catch(() => {});
  }, [customerId, unreadCount]);

  useEffect(() => {
    const area = scrollRef.current;
    area?.scrollTo({ top: area.scrollHeight });
  }, [messageCount, failedCount]);

  function setDelivery(messageId: string, deliveryStatus: DeliveryStatus) {
    setOutbox((current) =>
      current.map((message) =>
        message.id === messageId ? { ...message, deliveryStatus } : message,
      ),
    );
  }

  async function deliver(message: Message) {
    setDelivery(message.id, "PENDING");
    try {
      await sendReply({ customerId, messageId: message.id, text: message.text });
      setDelivery(message.id, "SENT");
    } catch {
      setDelivery(message.id, "FAILED");
    }
  }

  function send(text: string) {
    const message: Message = {
      id: `reply-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      sender: "SALES",
      text,
      createdAt: new Date().toISOString(),
      deliveryStatus: "PENDING",
    };
    setOutbox((current) => [...current, message]);
    void deliver(message);
  }

  return (
    <>
      <div
        ref={scrollRef}
        role="log"
        aria-label="Isi chat"
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        {messageCount ? (
          <div className="mx-auto flex min-h-full max-w-220 flex-col justify-end gap-2 px-4 py-4 lg:px-6">
            {groupByDay(messages).map((group) => (
              <div key={group.day} className="grid grid-cols-1 gap-2">
                <p className="mt-2 mb-1 justify-self-center rounded-full bg-border px-4 py-1 text-small font-medium text-foreground-soft">
                  {group.day}
                </p>
                {group.messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    customerName={customerName}
                    onRetry={() => void deliver(message)}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Belum ada percakapan"
            description="Pesan pelanggan, balasan sales, dan pesan promosi akan muncul di sini."
            className="min-h-full content-center"
          />
        )}
      </div>
      <ReplyBox onSend={send} />
    </>
  );
}
