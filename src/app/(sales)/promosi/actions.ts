"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  changePromotion,
  createPromotion,
  pricePromotion,
  rejectPromotion,
  restorePromotion,
  searchPromotions,
  sendPromotion,
} from "@/lib/mock-data/promotion-flow";
import { phoneSchema, productSchema, shopNameSchema } from "@/lib/schemas";
import { requireSalesUser } from "@/lib/session";

const id = z.string().min(1).max(64);

const items = z
  .array(z.object({ sku: id, discountPercent: z.number().int().min(0).max(100) }))
  .min(1)
  .max(5);

const createSchema = z.object({
  shop: z.union([z.object({ id }), z.object({ name: shopNameSchema, phone: phoneSchema })]),
  product: productSchema.optional(),
  items,
});
const changeSchema = z.object({ id, items });
const sendSchema = z.object({ id, expectedMessage: z.string().min(1).max(4000) });
const rejectSchema = z.object({ id, reason: z.string().trim().min(1).max(200) });

export async function startSearch() {
  await requireSalesUser();
  await searchPromotions();
  revalidatePath("/promosi");
}

export async function priceItems(input: z.input<typeof items>) {
  await requireSalesUser();
  return pricePromotion(items.parse(input));
}

export async function addPromotion(input: z.input<typeof createSchema>) {
  await requireSalesUser();
  const result = await createPromotion(createSchema.parse(input));
  revalidatePath("/", "layout");
  return result;
}

// The actions below return false when the promotion must be checked again.
export async function savePromotion(input: z.input<typeof changeSchema>) {
  await requireSalesUser();
  const { id, items } = changeSchema.parse(input);
  const saved = await changePromotion(id, items);
  revalidatePath("/promosi");
  return saved;
}

export async function approvePromotion(input: z.input<typeof sendSchema>) {
  await requireSalesUser();
  const { id, expectedMessage } = sendSchema.parse(input);
  const sent = await sendPromotion(id, expectedMessage);
  revalidatePath("/", "layout");
  return sent;
}

export async function declinePromotion(input: z.input<typeof rejectSchema>) {
  await requireSalesUser();
  const { id, reason } = rejectSchema.parse(input);
  const rejected = await rejectPromotion(id, reason);
  revalidatePath("/promosi");
  return rejected;
}

export async function reopenPromotion(input: string) {
  await requireSalesUser();
  const reopened = await restorePromotion(id.parse(input));
  revalidatePath("/promosi");
  return reopened;
}
