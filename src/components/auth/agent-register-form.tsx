"use client";

import { useState } from "react";
import { registerAsAgent } from "@/app/auth-actions";
import { AuthForm } from "@/components/auth/auth-form";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";

export function AgentRegisterForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  return (
    <AuthForm
      submitLabel="Buat akun"
      nextPath="/agen"
      onSubmit={() => registerAsAgent({ name, phone, password })}
    >
      <TextField
        size="lg"
        label="Nama toko"
        autoComplete="organization"
        placeholder="Toko Sakura"
        maxLength={80}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <TextField
        size="lg"
        label="Nomor HP"
        type="tel"
        inputMode="tel"
        autoComplete="username"
        placeholder="0812-0000-0010"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
      />
      <PasswordField
        size="lg"
        label="Kata sandi"
        autoComplete="new-password"
        placeholder="Minimal 8 karakter"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
    </AuthForm>
  );
}
