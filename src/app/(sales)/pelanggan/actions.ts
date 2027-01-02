"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { findPhoneOwner } from "@/lib/mock-data/accounts";
import { addCustomer, changeConsent, createAccount, resetAccount } from "@/lib/mock-data/customers";
import { phoneSchema as phone, shopNameSchema } from "@/lib/schemas";
import { requireSalesUser } from "@/lib/session";

type AccountResult = { error: string; field?: "name" | "phone" } | { customerId: string };

const id = z.string().min(1).max(64);
const password = z.string().min(8).max(200);

const shopSchema = z.object({ name: shopNameSchema, phone, password });
const accountSchema = z.object({ customerId: id, phone, password });
const consentSchema = z.object({ customerId: id, accepts: z.boolean() });

// An account is refused when its number belongs to another shop, or when the shop changed meanwhile.
function accountError(phone: string): AccountResult {
  const owner = findPhoneOwner(phone);
  return owner
    ? { error: `Nomor ini sudah dipakai ${owner}.`, field: "phone" }
    : { error: "Akun toko ini baru saja berubah. Muat ulang halaman ini." };
}

export async function createCustomer(input: z.input<typeof shopSchema>): Promise<AccountResult> {
  await requireSalesUser();
  const { name, phone, password } = shopSchema.parse(input);
  const result = await addCustomer(name, phone, password);
  if ("taken" in result) {
    return result.taken === "phone"
      ? accountError(phone)
      : { error: "Toko ini sudah ada di daftar pelanggan.", field: "name" };
  }
  revalidatePath("/", "layout");
  return { customerId: result.id };
}

export async function createCustomerAccount(
  input: z.input<typeof accountSchema>,
): Promise<AccountResult> {
  await requireSalesUser();
  const { customerId, phone, password } = accountSchema.parse(input);
  if (!(await createAccount(customerId, phone, password))) return accountError(phone);
  revalidatePath("/pelanggan", "layout");
  return { customerId };
}

export async function resetCustomerPassword(
  input: z.input<typeof accountSchema>,
): Promise<AccountResult> {
  await requireSalesUser();
  const { customerId, phone, password } = accountSchema.parse(input);
  if (!(await resetAccount(customerId, phone, password))) return accountError(phone);
  revalidatePath("/pelanggan", "layout");
  return { customerId };
}

export async function saveConsent(input: z.input<typeof consentSchema>): Promise<void> {
  await requireSalesUser();
  const { customerId, accepts } = consentSchema.parse(input);
  await changeConsent(customerId, accepts);
  revalidatePath("/", "layout");
}
