"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { TextField } from "@/components/ui/text-field";
import { isMobilePhone, normalizePhone } from "@/lib/phone";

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

type AccountDetails = { name: string; phone: string; password: string };

type AccountFormProps = {
  title: string;
  submitLabel: string;
  // Left out for a new shop: sales fills in its name.
  shopName?: string;
  // Left out when the shop has no account yet.
  phone?: string;
  initialPassword: string;
  onSubmit: (details: AccountDetails) => Promise<{ error: string } | { customerId: string }>;
  onClose: (customerId: string | null) => void;
};

export function AccountForm({
  title,
  submitLabel,
  shopName,
  phone,
  initialPassword,
  onSubmit,
  onClose,
}: AccountFormProps) {
  const [name, setName] = useState(shopName ?? "");
  const [phoneText, setPhoneText] = useState(phone ?? "");
  const [password, setPassword] = useState(initialPassword);
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);
  const [copied, setCopied] = useState<"YES" | "FAILED" | null>(null);
  const [saving, startSaving] = useTransition();
  const formId = useId();

  const phoneNumber = normalizePhone(phoneText);
  const phoneError =
    phoneNumber.length > 9 && !isMobilePhone(phoneNumber)
      ? "Tulis nomor HP yang diawali 08."
      : undefined;
  const passwordError =
    password.length < MIN_PASSWORD ? `Minimal ${MIN_PASSWORD} karakter.` : undefined;
  const valid = name.trim() !== "" && isMobilePhone(phoneNumber) && !passwordError;

  function save(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    setError("");
    startSaving(async () => {
      try {
        const result = await onSubmit({ name, phone: phoneText, password });
        if ("error" in result) setError(result.error);
        else setSavedId(result.customerId);
      } catch {
        setError("Belum tersimpan. Periksa koneksi, lalu coba lagi.");
      }
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`Nomor HP: ${phoneNumber}\nKata sandi: ${password}`);
      setCopied("YES");
    } catch {
      setCopied("FAILED");
    }
  }

  if (savedId) {
    return (
      <Modal
        open
        onClose={() => onClose(savedId)}
        title="Akun siap dipakai"
        description={name}
        footer={
          <>
            <Button onClick={copy}>Salin info masuk</Button>
            <Button variant="primary" onClick={() => onClose(savedId)}>
              Selesai
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <Alert tone="warning">
            Kata sandi ini hanya tampil sekali. Salin sebelum jendela ini ditutup.
          </Alert>
          <dl className="grid gap-3 rounded-xl bg-background p-4">
            {[
              { label: "Nomor HP", value: phoneNumber },
              { label: "Kata sandi", value: password },
            ].map(({ label, value }) => (
              <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3">
                <dt className="text-muted">{label}</dt>
                <dd className="font-semibold wrap-anywhere select-all">{value}</dd>
              </div>
            ))}
          </dl>
          <p role="status" className="min-h-5 text-small text-muted">
            {copied === "YES" && "Info masuk sudah disalin."}
            {copied === "FAILED" && "Belum bisa menyalin. Pilih teksnya, lalu salin sendiri."}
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
      description={shopName}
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
        {error && <Alert tone="danger">{error}</Alert>}
        {shopName === undefined && (
          <TextField
            label="Nama toko"
            placeholder="Toko Sakura"
            autoComplete="off"
            maxLength={80}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
        {phone === undefined ? (
          <TextField
            label="Nomor HP"
            type="tel"
            inputMode="tel"
            placeholder="0812-0000-0010"
            autoComplete="off"
            maxLength={30}
            error={phoneError}
            value={phoneText}
            onChange={(event) => setPhoneText(event.target.value)}
          />
        ) : (
          <p>
            Nomor HP <span className="font-semibold">{phone}</span>
          </p>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
          <TextField
            label="Kata sandi"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={200}
            error={passwordError}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button className="mt-6.5 self-start" onClick={() => setPassword(makePassword())}>
            Buat acak
          </Button>
        </div>
      </form>
    </Modal>
  );
}
