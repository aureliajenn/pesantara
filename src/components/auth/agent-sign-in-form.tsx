"use client";

import { useState } from "react";
import { signInAsAgent } from "@/app/auth-actions";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthSwitch } from "@/components/auth/auth-switch";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";

export function AgentSignInForm() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);

  function toggleHelp() {
    setHelpOpen((open) => !open);
  }

  return (
    <>
      <AuthCard title="Masuk" description="Gunakan nomor HP dan kata sandi Anda.">
        <AuthForm
          submitLabel="Masuk"
          nextPath="/agen"
          onSubmit={() => signInAsAgent({ phone, password })}
        >
          <TextField
            size="lg"
            label="Nomor HP"
            type="tel"
            inputMode="tel"
            autoComplete="username"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <PasswordField
            size="lg"
            label="Kata sandi"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </AuthForm>
        {helpOpen && (
          <p role="status" className="text-center text-emphasis text-foreground-soft">
            Hubungi sales Anda untuk mengatur ulang kata sandi.
          </p>
        )}
      </AuthCard>
      <ForgotButton
        open={helpOpen}
        onToggle={toggleHelp}
        className="justify-self-center max-lg:hidden"
      />
      <AuthSwitch question="Belum punya akun?" href="/agen/daftar" label="Buat akun">
        <ForgotButton
          open={helpOpen}
          onToggle={toggleHelp}
          className="px-3! text-white! hover:bg-white/15! lg:hidden"
        />
      </AuthSwitch>
    </>
  );
}

type ForgotButtonProps = { open: boolean; onToggle: () => void; className: string };

function ForgotButton({ open, onToggle, className }: ForgotButtonProps) {
  return (
    <Button variant="ghost" className={className} aria-expanded={open} onClick={onToggle}>
      Lupa kata sandi
    </Button>
  );
}
