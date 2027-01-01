"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  addSalesReply,
  approveOrder,
  markChatRead,
  rejectOrder,
  sendOrderReply,
  skipOrderReply,
} from "@/lib/mock-data/chats";

const id = z.string().min(1).max(64);

const replySchema = z.object({
  customerId: id,
  messageId: id,
  text: z.string().trim().min(1).max(4000),
});

const approveSchema = z.object({
  customerId: id,
  revision: z.string().min(1).max(4000),
  rememberTerm: z.boolean(),
});

const rejectSchema = z.object({
  customerId: id,
  reason: z.string().trim().min(1).max(200),
});

const orderReplySchema = z.object({
  customerId: id,
  messageId: id,
  offerSkus: z.array(id).max(2),
});

export async function openChat(customerId: string) {
  await markChatRead(id.parse(customerId));
  revalidatePath("/", "layout");
}

export async function sendReply(input: z.input<typeof replySchema>) {
  const { customerId, messageId, text } = replySchema.parse(input);
  await addSalesReply(customerId, messageId, text);
  revalidatePath("/", "layout");
}

export async function approve(input: z.input<typeof approveSchema>) {
  const { customerId, revision, rememberTerm } = approveSchema.parse(input);
  const approved = await approveOrder(customerId, revision, rememberTerm);
  revalidatePath("/", "layout");
  return approved;
}

export async function reject(input: z.input<typeof rejectSchema>) {
  const { customerId, reason } = rejectSchema.parse(input);
  await rejectOrder(customerId, reason);
  revalidatePath("/", "layout");
}

export async function sendApprovedReply(input: z.input<typeof orderReplySchema>) {
  const { customerId, messageId, offerSkus } = orderReplySchema.parse(input);
  await sendOrderReply(customerId, messageId, offerSkus);
  revalidatePath("/", "layout");
}

export async function skipReply(customerId: string) {
  await skipOrderReply(id.parse(customerId));
  revalidatePath("/", "layout");
}
