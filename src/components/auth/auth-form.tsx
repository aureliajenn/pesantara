"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type AuthFormProps = {
  submitLabel: string;
  nextPath: string;
  onSubmit: () => Promise<{ error: string } | null>;
  children: ReactNode;
};

export function AuthForm({ submitLabel, nextPath, onSubmit, children }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await onSubmit();
        if (result) setError(result.error);
        else router.replace(nextPath);
      } catch {
        setError("Tidak bisa terhubung. Periksa koneksi internet, lalu coba lagi.");
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      {children}
      {error && <Alert tone="danger">{error}</Alert>}
      <Button type="submit" variant="primary" loading={pending} className="min-h-12 lg:min-h-11">
        {submitLabel}
      </Button>
    </form>
  );
}
