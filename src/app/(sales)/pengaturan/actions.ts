"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { removeTerm } from "@/lib/mock-data/learned-terms";
import { storeTerm } from "@/lib/mock-data/settings";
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
  shop: z.union([z.object({ id }), z.object({ name: text(80) })]),
});

// False when the name of the new shop is already taken.
export async function saveLearnedTerm(input: z.input<typeof termSchema>): Promise<boolean> {
  await requireSalesUser();
  const { id, term, productName, shop } = termSchema.parse(input);
  const saved = await storeTerm(shop, term, productName, id);
  if (saved) revalidatePath("/", "layout");
  return saved;
}

export async function deleteLearnedTerm(termId: string): Promise<void> {
  await requireSalesUser();
  removeTerm(id.parse(termId));
  revalidatePath("/pengaturan");
}
