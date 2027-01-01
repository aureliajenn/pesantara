"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { markSellerRead, sendToSeller } from "@/lib/mock-data/sellers";

const id = z.string().min(1).max(64);

const messageSchema = z.object({
  sellerId: id,
  messageId: id,
  text: z.string().trim().min(1).max(4000),
});

export async function openSeller(sellerId: string) {
  await markSellerRead(id.parse(sellerId));
  revalidatePath("/", "layout");
}

export async function sendMessage(input: z.input<typeof messageSchema>) {
  const { sellerId, messageId, text } = messageSchema.parse(input);
  await sendToSeller(sellerId, messageId, text);
  revalidatePath("/", "layout");
}
