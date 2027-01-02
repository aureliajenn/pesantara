"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ShopProblem } from "@/lib/mock-data/customers";
import { removeTerm } from "@/lib/mock-data/learned-terms";
import { storeTerm } from "@/lib/mock-data/settings";
import { phoneSchema, shopNameSchema } from "@/lib/schemas";
import { requireSalesUser } from "@/lib/session";

const text = (max: number, min = 1) =>
  z
    .string()
    .transform((value) => value.trim().replace(/\s+/g, " "))
    .pipe(z.string().min(min).max(max));
const id = z.string().min(1).max(64);

const termSchema = z.object({
  id: id.optional(),
  term: text(60, 2),
  productName: text(60),
  shop: z.union([z.object({ id }), z.object({ name: shopNameSchema, phone: phoneSchema })]),
});

// Returns what is already in use by another shop, or null when it is saved.
export async function saveLearnedTerm(
  input: z.input<typeof termSchema>,
): Promise<ShopProblem | null> {
  await requireSalesUser();
  const { id, term, productName, shop } = termSchema.parse(input);
  const problem = await storeTerm(shop, term, productName, id);
  if (!problem) revalidatePath("/", "layout");
  return problem;
}

export async function deleteLearnedTerm(termId: string): Promise<void> {
  await requireSalesUser();
  removeTerm(id.parse(termId));
  revalidatePath("/pengaturan");
}
