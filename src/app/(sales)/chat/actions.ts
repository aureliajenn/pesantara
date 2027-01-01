"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addSalesReply, markChatRead } from "@/lib/mock-data/chats";

const replySchema = z.object({
  customerId: z.string().min(1).max(64),
  messageId: z.string().min(1).max(64),
  text: z.string().trim().min(1).max(4000),
});

export async function openChat(customerId: string) {
  await markChatRead(z.string().min(1).max(64).parse(customerId));
  revalidatePath("/", "layout");
}

export async function sendReply(input: z.input<typeof replySchema>) {
  const { customerId, messageId, text } = replySchema.parse(input);
  await addSalesReply(customerId, messageId, text);
  revalidatePath("/", "layout");
}
