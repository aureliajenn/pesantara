"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { markSellerRead, sendToSeller } from "@/lib/mock-data/sellers";
import { requireAgentShop } from "@/lib/session";

const id = z.string().min(1).max(64);

const messageSchema = z.object({
  sellerId: id,
  messageId: id,
  text: z.string().trim().min(1).max(4000),
  // Set when the text answers a promotion with one of its buttons.
  promotionId: id.optional(),
});

export async function openSeller(sellerId: string) {
  const shop = await requireAgentShop();
  await markSellerRead(shop, id.parse(sellerId));
  revalidatePath("/", "layout");
}

export async function sendMessage(input: z.input<typeof messageSchema>) {
  const shop = await requireAgentShop();
  const { sellerId, messageId, text, promotionId } = messageSchema.parse(input);
  await sendToSeller(shop, sellerId, messageId, text, promotionId);
  revalidatePath("/", "layout");
}
