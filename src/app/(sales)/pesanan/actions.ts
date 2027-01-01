"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { cancelOrder, changeShipping } from "@/lib/mock-data/chats";
import { requireSalesUser } from "@/lib/session";

const orderNumber = z.string().min(1).max(32);

const shippingSchema = z.object({
  orderNumber,
  status: z.enum(["PREPARING", "SHIPPED", "RECEIVED"]),
});

const cancelSchema = z.object({
  orderNumber,
  reason: z.string().trim().min(1).max(200),
  notifyCustomer: z.boolean(),
});

// Both return false when the order changed and must be checked again.
export async function updateShipping(input: z.input<typeof shippingSchema>) {
  await requireSalesUser();
  const { orderNumber, status } = shippingSchema.parse(input);
  const updated = await changeShipping(orderNumber, status);
  revalidatePath("/", "layout");
  return updated;
}

export async function cancelApprovedOrder(input: z.input<typeof cancelSchema>) {
  await requireSalesUser();
  const { orderNumber, reason, notifyCustomer } = cancelSchema.parse(input);
  const cancelled = await cancelOrder(orderNumber, reason, notifyCustomer);
  revalidatePath("/", "layout");
  return cancelled;
}
