"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { registerShop, signInSalesUser, signInShop } from "@/lib/mock-data/accounts";
import { isShopWithoutAccount } from "@/lib/mock-data/customers";
import { isMobilePhone, normalizePhone } from "@/lib/phone";
import { closeSession, startSession, type SessionRole } from "@/lib/session";

// Null means the account is signed in.
type AuthResult = { error: string } | null;

const password = z.string().min(1).max(200);
const salesSchema = z.object({ email: z.string().trim().min(1).max(200), password });
const agentSchema = z.object({ phone: z.string().trim().min(1).max(30), password });
const shopSchema = z.object({
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(1).max(30),
  password,
});

export async function signInAsSales(input: z.input<typeof salesSchema>): Promise<AuthResult> {
  const parsed = salesSchema.safeParse(input);
  if (!parsed.success) return { error: "Isi email dan kata sandi." };
  const token = await signInSalesUser(parsed.data.email, parsed.data.password);
  if (!token) return { error: "Email atau kata sandi salah." };
  await startSession("sales", token);
  return null;
}

export async function signInAsAgent(input: z.input<typeof agentSchema>): Promise<AuthResult> {
  const parsed = agentSchema.safeParse(input);
  if (!parsed.success) return { error: "Isi nomor HP dan kata sandi." };
  const token = await signInShop(normalizePhone(parsed.data.phone), parsed.data.password);
  if (!token) return { error: "Nomor HP atau kata sandi salah." };
  await startSession("agent", token);
  return null;
}

export async function registerAsAgent(input: z.input<typeof shopSchema>): Promise<AuthResult> {
  const parsed = shopSchema.safeParse(input);
  if (!parsed.success) return { error: "Isi nama toko, nomor HP, dan kata sandi." };
  const phone = normalizePhone(parsed.data.phone);
  if (!isMobilePhone(phone)) return { error: "Tulis nomor HP yang diawali 08." };
  if (parsed.data.password.length < 8) return { error: "Kata sandi minimal 8 karakter." };

  const name = parsed.data.name.replace(/\s+/g, " ");
  if (isShopWithoutAccount(name)) {
    return { error: "Toko ini sudah terdaftar di sales. Minta sales membuatkan akunnya." };
  }
  const result = await registerShop(name, phone, parsed.data.password);
  if ("taken" in result) {
    const taken = result.taken === "phone" ? "Nomor HP" : "Nama toko";
    return { error: `${taken} ini sudah terdaftar. Silakan masuk.` };
  }
  await startSession("agent", result.token);
  return null;
}

export async function signOut(role: SessionRole) {
  const target = z.enum(["sales", "agent"]).parse(role);
  await closeSession(target);
  redirect(target === "sales" ? "/masuk" : "/agen/masuk");
}
