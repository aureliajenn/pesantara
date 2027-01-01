import type { Metadata } from "next";
import { AgentRegisterForm } from "@/components/auth/agent-register-form";
import { AuthScreen } from "@/components/auth/auth-screen";
import { AuthSwitch } from "@/components/auth/auth-switch";

export const metadata: Metadata = { title: "Buat akun | Pesantara" };

export default function AgentRegisterPage() {
  return (
    <AuthScreen
      audience="agent"
      title="Buat akun"
      description="Isi data toko Anda untuk mulai memesan."
    >
      <AgentRegisterForm />
      <AuthSwitch question="Sudah punya akun?" href="/agen/masuk" label="Masuk" />
    </AuthScreen>
  );
}
