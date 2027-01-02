"use client";

import { useState } from "react";
import { signInAsSales } from "@/app/auth-actions";
import { AuthForm } from "@/components/auth/auth-form";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";

export function SalesSignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <AuthForm
      submitLabel="Masuk"
      nextPath="/beranda"
      onSubmit={() => signInAsSales({ email, password })}
    >
      <TextField
        label="Email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <PasswordField
        label="Kata sandi"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
    </AuthForm>
  );
}
