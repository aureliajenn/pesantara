"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  cancelOrder,
  changeOrder,
  changeShipping,
  previewOrderChange,
} from "@/lib/mock-data/chats";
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

const linesSchema = z
  .array(
    z.object({ sku: z.string().min(1).max(64), quantity: z.number().int().min(1).max(100_000) }),
  )
  .min(1)
  .max(50);

const previewSchema = z.object({ orderNumber, lines: linesSchema });

const changeSchema = previewSchema.extend({
  expectedTotal: z.number().int().min(0),
  notifyCustomer: z.boolean(),
});

// The actions that save return false when the order changed and must be checked again.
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

export async function previewApprovedOrder(input: z.input<typeof previewSchema>) {
  await requireSalesUser();
  const { orderNumber, lines } = previewSchema.parse(input);
  return previewOrderChange(orderNumber, lines);
}

export async function changeApprovedOrder(input: z.input<typeof changeSchema>) {
  await requireSalesUser();
  const { orderNumber, lines, expectedTotal, notifyCustomer } = changeSchema.parse(input);
  const changed = await changeOrder(orderNumber, lines, expectedTotal, notifyCustomer);
  revalidatePath("/", "layout");
  return changed;
}
