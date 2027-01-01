"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addProduct, addStock, changeItem } from "@/lib/mock-data/stock";
import { requireSalesUser } from "@/lib/session";

const name = z
  .string()
  .transform((text) => text.trim().replace(/\s+/g, " "))
  .pipe(z.string().min(1).max(60));
const sku = z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,20}$/);
const price = z.number().int().min(1).max(100_000_000);
const quantity = z.number().int().min(1).max(100_000);
const seen = z.object({ onHand: z.number().int().min(0), price });

const arrivalSchema = z.object({ sku, quantity, price, seen });
const productSchema = z.object({ sku, productName: name, variant: name, price, quantity });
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
