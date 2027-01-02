"use client";

import { useState } from "react";
import { signInAsAgent } from "@/app/auth-actions";
import { AuthForm } from "@/components/auth/auth-form";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";

export function AgentSignInForm() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <>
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
      <Button
        variant="ghost"
        className="justify-self-center"
        aria-expanded={helpOpen}
        onClick={() => setHelpOpen((open) => !open)}
      >
        Lupa kata sandi
      </Button>
      {helpOpen && (
        <p role="status" className="text-center text-foreground-soft">
          Hubungi sales Anda untuk mengatur ulang kata sandi.
        </p>
      )}
    </>
  );
}
