import { z } from "zod";
import { isMobilePhone, normalizePhone } from "@/lib/phone";

// Input rules that more than one page uses.
function nameSchema(maxLength: number) {
  return z
    .string()
    .transform((text) => text.trim().replace(/\s+/g, " "))
    .pipe(z.string().min(1).max(maxLength));
}

export const shopNameSchema = nameSchema(80);
export const phoneSchema = z.string().max(30).transform(normalizePhone).refine(isMobilePhone);

export const skuSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9-]{3,20}$/);
export const priceSchema = z.number().int().min(1).max(100_000_000);

export const productSchema = z.object({
  sku: skuSchema,
  productName: nameSchema(60),
  variant: nameSchema(60),
  price: priceSchema,
  quantity: z.number().int().min(1).max(100_000),
});
