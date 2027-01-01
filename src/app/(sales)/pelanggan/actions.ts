"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  addCustomer,
  changeConsent,
  createAccount,
  resetPassword,
} from "@/lib/mock-data/customers";
import { isMobilePhone, normalizePhone } from "@/lib/phone";
import { requireSalesUser } from "@/lib/session";

type AccountResult = { error: string } | { customerId: string };

const id = z.string().min(1).max(64);
const password = z.string().min(8).max(200);
const phone = z.string().max(30).transform(normalizePhone).refine(isMobilePhone);
const shopName = z
  .string()
  .transform((text) => text.trim().replace(/\s+/g, " "))
  .pipe(z.string().min(1).max(80));

const shopSchema = z.object({ name: shopName, phone, password });
const accountSchema = z.object({ customerId: id, phone, password });
const passwordSchema = z.object({ customerId: id, password });
const consentSchema = z.object({ customerId: id, accepts: z.boolean() });

const PHONE_TAKEN = "Nomor HP ini sudah dipakai toko lain.";

export async function createCustomer(input: z.input<typeof shopSchema>): Promise<AccountResult> {
  await requireSalesUser();
  const { name, phone, password } = shopSchema.parse(input);
  const result = await addCustomer(name, phone, password);
  if ("taken" in result) {
    return { error: result.taken === "phone" ? PHONE_TAKEN : "Toko ini sudah ada." };
  }
  revalidatePath("/", "layout");
  return { customerId: result.id };
}

export async function createCustomerAccount(
  input: z.input<typeof accountSchema>,
): Promise<AccountResult> {
  await requireSalesUser();
  const { customerId, phone, password } = accountSchema.parse(input);
  if (!(await createAccount(customerId, phone, password))) return { error: PHONE_TAKEN };
  revalidatePath("/pelanggan", "layout");
  return { customerId };
}

export async function resetCustomerPassword(
  input: z.input<typeof passwordSchema>,
): Promise<AccountResult> {
  await requireSalesUser();
  const { customerId, password } = passwordSchema.parse(input);
  if (!(await resetPassword(customerId, password))) return { error: "Akun toko ini tidak ada." };
  return { customerId };
}

export async function saveConsent(input: z.input<typeof consentSchema>): Promise<void> {
  await requireSalesUser();
  const { customerId, accepts } = consentSchema.parse(input);
  await changeConsent(customerId, accepts);
  revalidatePath("/", "layout");
}
