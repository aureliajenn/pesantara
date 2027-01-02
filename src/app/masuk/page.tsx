import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthScreen } from "@/components/auth/auth-screen";
import { SalesSignInForm } from "@/components/auth/sales-sign-in-form";
import { getSalesUser } from "@/lib/session";

export const metadata: Metadata = { title: "Masuk | Pesantara" };

export default async function SalesSignInPage() {
  if (await getSalesUser()) redirect("/beranda");

  return (
    <AuthScreen audience="sales">
      <AuthCard title="Masuk" description="Gunakan akun sales Anda.">
        <SalesSignInForm />
      </AuthCard>
    </AuthScreen>
  );
}
