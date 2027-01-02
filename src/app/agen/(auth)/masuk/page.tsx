import type { Metadata } from "next";
import { AgentSignInForm } from "@/components/auth/agent-sign-in-form";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = { title: "Masuk | Pesantara" };

export default function AgentSignInPage() {
  return (
    <AuthScreen audience="agent">
      <AgentSignInForm />
    </AuthScreen>
  );
}
