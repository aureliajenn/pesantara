"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { InfoRows } from "@/components/ui/info-rows";
import { Modal } from "@/components/ui/modal";
import { PhoneField } from "@/components/ui/phone-field";
import { TextField } from "@/components/ui/text-field";
import { formatPhone, isMobilePhone, normalizePhone } from "@/lib/phone";

const MIN_PASSWORD = 8;
// Without letters and digits that look alike.
const PASSWORD_LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";

export function makePassword() {
  const letters = Array.from(
    crypto.getRandomValues(new Uint32Array(8)),
    (value) => PASSWORD_LETTERS[value % PASSWORD_LETTERS.length],
  ).join("");
  return `${letters.slice(0, 4)}-${letters.slice(4)}`;
}

type AccountProblem = { error: string; field?: "name" | "phone" };
type AccountDetails = { name: string; phone: string; password: string };

type AccountFormProps = {
  title: string;
  submitLabel: string;
  // Left out for a new shop: sales fills in its name.
  shopName?: string;
  initialPhone?: string;
  initialPassword: string;
  onSubmit: (details: AccountDetails) => Promise<AccountProblem | { customerId: string }>;
  // "notice" confirms what was done.
  onClose: (customerId: string | null, notice?: string) => void;
};

export function AccountForm({
  title,
  submitLabel,
  shopName,
  initialPhone,
  initialPassword,
  onSubmit,
  onClose,
}: AccountFormProps) {
  const [name, setName] = useState(shopName ?? "");
  const [phoneText, setPhoneText] = useState(formatPhone(initialPhone ?? ""));
  const [password, setPassword] = useState(initialPassword);
  const [problem, setProblem] = useState<AccountProblem | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [saving, startSaving] = useTransition();
  const formId = useId();

  const phoneNumber = normalizePhone(phoneText);
  const passwordError =
    password.length < MIN_PASSWORD ? `Paling sedikit ${MIN_PASSWORD} karakter.` : undefined;
  const valid = name.trim() !== "" && isMobilePhone(phoneNumber) && !passwordError;

  function save(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    setProblem(null);
    startSaving(async () => {
      try {
        const result = await onSubmit({ name, phone: phoneText, password });
        if ("error" in result) setProblem(result);
        else setSavedId(result.customerId);
      } catch {
        setProblem({ error: "Belum tersimpan. Periksa koneksi, lalu coba lagi." });
      }
    });
  }

  const shop = name.trim();

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        `Nomor HP: ${formatPhone(phoneNumber)}\nKata sandi: ${password}`,
      );
      onClose(savedId, `Info masuk ${shop} disalin.`);
    } catch {
      setCopyFailed(true);
    }
  }

  if (savedId) {
    return (
      <Modal
        open
        onClose={() => onClose(savedId)}
        title="Akun siap dipakai"
        footer={
          <>
            <Button onClick={() => onClose(savedId)}>Tutup</Button>
            <Button variant="primary" onClick={copy}>
              Salin info masuk
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-5">
          {copyFailed && (
            <Alert tone="danger">Belum bisa menyalin. Pilih teksnya, lalu salin sendiri.</Alert>
          )}
          <InfoRows
            rows={[
              { label: "Toko", value: shop },
              { label: "Nomor HP", value: formatPhone(phoneNumber) },
              { label: "Kata sandi", value: password },
            ]}
          />
          <p className="text-foreground-soft">
            Kirim info ini ke toko. Kata sandi tidak ditampilkan lagi setelah pop-up ditutup.
          </p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open
      onClose={() => onClose(null)}
      title={title}
      footer={
        <>
          <Button disabled={saving} onClick={() => onClose(null)}>
            Batal
          </Button>
          <Button type="submit" form={formId} variant="primary" loading={saving} disabled={!valid}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={save} aria-label={title} className="grid gap-5">
        {problem && !problem.field && <Alert tone="danger">{problem.error}</Alert>}
        {shopName !== undefined ? (
          <p className="text-emphasis font-semibold">{shopName}</p>
        ) : (
          <TextField
            label="Nama toko"
            placeholder="Toko Sakura"
            autoComplete="off"
            maxLength={80}
            error={problem?.field === "name" ? problem.error : undefined}
            value={name}
            onChange={(event) => {
              setProblem(null);
              setName(event.target.value);
            }}
          />
        )}
        <PhoneField
          error={problem?.field === "phone" ? problem.error : undefined}
          value={phoneText}
          onValueChange={(value) => {
            setProblem(null);
            setPhoneText(value);
          }}
        />
        <TextField
          label="Kata sandi"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={200}
          error={passwordError}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          action={
            <Button
              variant="ghost"
              aria-label="Buat kata sandi acak"
              className="px-3! lg:min-h-7!"
              onClick={() => setPassword(makePassword())}
            >
              Acak
            </Button>
          }
        />
      </form>
    </Modal>
  );
}
