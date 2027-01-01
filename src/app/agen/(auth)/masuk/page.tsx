import type { Metadata } from "next";
import { AgentSignInForm } from "@/components/auth/agent-sign-in-form";
import { AuthScreen } from "@/components/auth/auth-screen";
import { AuthSwitch } from "@/components/auth/auth-switch";

export const metadata: Metadata = { title: "Masuk | Pesantara" };

export default function AgentSignInPage() {
  return (
    <AuthScreen
      audience="agent"
      title="Masuk"
      description="Gunakan nomor HP dan kata sandi Anda."
    >
      <AgentSignInForm />
      <AuthSwitch question="Belum punya akun?" href="/agen/daftar" label="Buat akun" />
    </AuthScreen>
  );
}
