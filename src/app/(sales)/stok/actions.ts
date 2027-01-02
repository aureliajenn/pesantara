"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addProduct, addStock, changeItem } from "@/lib/mock-data/stock";
import { priceSchema as price, productSchema, skuSchema as sku } from "@/lib/schemas";
import { requireSalesUser } from "@/lib/session";

const quantity = z.number().int().min(1).max(100_000);
const seen = z.object({ onHand: z.number().int().min(0), price });

const arrivalSchema = z.object({ sku, quantity, price, seen });
const changeSchema = arrivalSchema.extend({ quantity: z.number().int().min(0).max(100_000) });

export async function receiveStock(input: z.input<typeof arrivalSchema>) {
  await requireSalesUser();
  const { sku, quantity, price, seen } = arrivalSchema.parse(input);
  const result = addStock(sku, quantity, price, seen);
  revalidatePath("/", "layout");
  return result;
}

export async function createProduct(input: z.input<typeof productSchema>) {
  await requireSalesUser();
  const result = addProduct(productSchema.parse(input));
  revalidatePath("/", "layout");
  return result;
}

export async function changeProduct(input: z.input<typeof changeSchema>) {
  await requireSalesUser();
  const { sku, quantity, price, seen } = changeSchema.parse(input);
  const result = changeItem(sku, quantity, price, seen);
  revalidatePath("/", "layout");
  return result;
}
