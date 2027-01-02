"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  approveChange,
  approveOrder,
  closeWithoutReply,
  markChatRead,
  previewOrderEdit,
  redoDraftWithNote,
  rejectDraft,
  retryFailedChat,
  saveOrderEdit,
  sendDraftedText,
  sendOrderReply,
  sendOwnReply,
  setChatLabel,
  skipOrderReply,
} from "@/lib/mock-data/chats";
import { listShopOrders } from "@/lib/mock-data/orders";
import { requireSalesUser } from "@/lib/session";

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

const approveChangeSchema = z.object({
  customerId: id,
  revision: z.string().min(1).max(8000),
  // Saved with a cancelled order.
  reason: z.string().trim().min(1).max(200),
});

const editSchema = z.object({
  customerId: id,
  edit: z.object({
    lines: z
      .array(z.object({ id, sku: id, quantity: z.number().int().min(1).max(100_000) }))
      .min(1)
      .max(50),
    offers: z.array(z.object({ sku: id, percent: z.number().int().min(0).max(100) })).max(2),
    note: z.string().trim().max(200),
  }),
});

const approveEditSchema = editSchema.extend({
  revision: z.string().min(1).max(4000),
  rememberTerm: z.boolean(),
});

const rejectSchema = z.object({
  customerId: id,
  reason: z.string().trim().min(1).max(200),
});

const redoSchema = z.object({
  customerId: id,
  note: z.string().trim().min(1).max(200),
});

const labelSchema = z.object({
  customerId: id,
  label: z.enum(["ORDER", "QUESTION", "MANUAL"]),
});

const orderReplySchema = z.object({
  customerId: id,
  messageId: id,
  body: z.string().trim().min(1).max(4000),
  offerSkus: z.array(id).max(2),
});

export async function openChat(customerId: string) {
  await requireSalesUser();
  await markChatRead(id.parse(customerId));
  revalidatePath("/", "layout");
}

export async function sendReply(input: z.input<typeof replySchema>) {
  await requireSalesUser();
  const { customerId, messageId, text } = replySchema.parse(input);
  await sendOwnReply(customerId, messageId, text);
  revalidatePath("/", "layout");
}

// The number of the new order, or null when the draft changed.
function newOrderNumber(customerId: string, approved: boolean) {
  return approved ? (listShopOrders(customerId)[0]?.orderNumber ?? null) : null;
}

export async function approve(input: z.input<typeof approveSchema>) {
  await requireSalesUser();
  const { customerId, revision, rememberTerm } = approveSchema.parse(input);
  const approved = await approveOrder(customerId, revision, rememberTerm);
  revalidatePath("/", "layout");
  return newOrderNumber(customerId, approved);
}

export async function approveOrderChange(input: z.input<typeof approveChangeSchema>) {
  await requireSalesUser();
  const { customerId, revision, reason } = approveChangeSchema.parse(input);
  const approved = await approveChange(customerId, revision, reason);
  revalidatePath("/", "layout");
  return approved;
}

export async function reject(input: z.input<typeof rejectSchema>) {
  await requireSalesUser();
  const { customerId, reason } = rejectSchema.parse(input);
  await rejectDraft(customerId, reason);
  revalidatePath("/", "layout");
}

export async function sendApprovedReply(input: z.input<typeof orderReplySchema>) {
  await requireSalesUser();
  const { customerId, messageId, body, offerSkus } = orderReplySchema.parse(input);
  await sendOrderReply(customerId, messageId, body, offerSkus);
  revalidatePath("/", "layout");
}

export async function skipReply(customerId: string) {
  await requireSalesUser();
  await skipOrderReply(id.parse(customerId));
  revalidatePath("/", "layout");
}

export async function previewEdit(input: z.input<typeof editSchema>) {
  await requireSalesUser();
  const { customerId, edit } = editSchema.parse(input);
  return previewOrderEdit(customerId, edit);
}

export async function saveEdit(input: z.input<typeof editSchema>) {
  await requireSalesUser();
  const { customerId, edit } = editSchema.parse(input);
  const saved = await saveOrderEdit(customerId, edit);
  revalidatePath("/", "layout");
  return saved;
}

// The revision comes from the preview, so sales approves exactly what the form showed.
export async function approveEdit(input: z.input<typeof approveEditSchema>) {
  await requireSalesUser();
  const { customerId, edit, revision, rememberTerm } = approveEditSchema.parse(input);
  const approved =
    (await saveOrderEdit(customerId, edit)) &&
    (await approveOrder(customerId, revision, rememberTerm));
  revalidatePath("/", "layout");
  return newOrderNumber(customerId, approved);
}

export async function redoDraft(input: z.input<typeof redoSchema>) {
  await requireSalesUser();
  const { customerId, note } = redoSchema.parse(input);
  await redoDraftWithNote(customerId, note);
  revalidatePath("/", "layout");
}

export async function retryProcessing(customerId: string) {
  await requireSalesUser();
  await retryFailedChat(id.parse(customerId));
  revalidatePath("/", "layout");
}

export async function sendDraft(input: z.input<typeof replySchema>) {
  await requireSalesUser();
  const { customerId, messageId, text } = replySchema.parse(input);
  await sendDraftedText(customerId, messageId, text);
  revalidatePath("/", "layout");
}

export async function closeChat(customerId: string) {
  await requireSalesUser();
  await closeWithoutReply(id.parse(customerId));
  revalidatePath("/", "layout");
}

export async function changeLabel(input: z.input<typeof labelSchema>) {
  await requireSalesUser();
  const { customerId, label } = labelSchema.parse(input);
  await setChatLabel(customerId, label);
  revalidatePath("/", "layout");
}
