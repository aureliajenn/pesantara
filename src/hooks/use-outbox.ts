"use client";

import { useState } from "react";
import type { DeliveryStatus, Message, MessageSender } from "@/lib/types";

// Shows messages right away and keeps the ones that fail so they can be sent again.
export function useOutbox<Extra extends object = object>(
  sender: MessageSender,
  savedMessages: Message[],
  deliver: (message: Message & Extra) => Promise<void>,
) {
  const [outbox, setOutbox] = useState<(Message & Extra)[]>([]);
  const savedIds = new Set(savedMessages.map((message) => message.id));
  const unsaved = outbox.filter((message) => !savedIds.has(message.id));

  function setDelivery(messageId: string, deliveryStatus: DeliveryStatus) {
    setOutbox((current) =>
      current.map((message) =>
        message.id === messageId ? { ...message, deliveryStatus } : message,
      ),
    );
  }

  async function submit(message: Message & Extra) {
    setDelivery(message.id, "PENDING");
    try {
      await deliver(message);
      setDelivery(message.id, "SENT");
    } catch {
      setDelivery(message.id, "FAILED");
    }
  }

  function send(text: string, extra: Extra) {
    const message: Message & Extra = {
      id: `message-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      sender,
      text,
      createdAt: new Date().toISOString(),
      deliveryStatus: "PENDING",
      ...extra,
    };
    setOutbox((current) => [...current, message]);
    void submit(message);
  }

  function retry(messageId: string) {
    const message = outbox.find(({ id }) => id === messageId);
    if (message) void submit(message);
  }

  return { unsaved, send, retry };
}
