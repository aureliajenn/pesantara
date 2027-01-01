"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { saveLearnedTerm } from "@/app/(sales)/pengaturan/actions";
import type { TermChoices } from "@/components/settings/term-settings";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Combobox, type ComboboxValue } from "@/components/ui/combobox";
import { Modal } from "@/components/ui/modal";
import { TextField } from "@/components/ui/text-field";
import type { LearnedTerm } from "@/lib/types";

type TermFormProps = {
  term: LearnedTerm | null;
  terms: LearnedTerm[];
  choices: TermChoices;
  onSaved: (message: string) => void;
  onClose: () => void;
};

const MAX_PRODUCT = 60;
const MAX_SHOP = 80;

function tooLong(text: string, max: number) {
  return text.trim().length > max ? `Maksimal ${max} huruf.` : undefined;
}

function normalize(text: string) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

export function TermForm({ term, terms, choices, onSaved, onClose }: TermFormProps) {
  const [text, setText] = useState(term?.term ?? "");
  const [product, setProduct] = useState<ComboboxValue>({
    text: term?.productName ?? "",
    value: term?.inStock ? term.productName : null,
  });
  const [shop, setShop] = useState<ComboboxValue>({
    text: term?.customerName ?? "",
    value: term?.customerId ?? null,
  });
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();
  const formId = useId();

  const title = term ? "Ubah istilah" : "Tambah istilah";
  const normalized = normalize(text);
  const replaced = terms.find(
    (other) =>
      other.id !== term?.id && other.customerId === shop.value && other.term === normalized,
  );
  const productError = tooLong(product.text, MAX_PRODUCT);
  const shopError = tooLong(shop.text, MAX_SHOP);
  const valid =
    normalized.length >= 2 &&
    product.text.trim() !== "" &&
    shop.text.trim() !== "" &&
    !productError &&
    !shopError;

  function save(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    setError("");
    startSaving(async () => {
      try {
        const saved = await saveLearnedTerm({
          id: term?.id,
          term: text,
          productName: product.value ?? product.text,
          shop: shop.value ? { id: shop.value } : { name: shop.text },
        });
        if (saved) onSaved(`Istilah “${normalized}” disimpan.`);
        else setError("Nama toko ini sudah dipakai. Pilih tokonya dari daftar.");
      } catch {
        setError("Belum tersimpan. Periksa koneksi, lalu coba lagi.");
      }
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button disabled={saving} onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={formId} variant="primary" loading={saving} disabled={!valid}>
            Simpan istilah
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={save} aria-label={title} className="grid gap-5">
        {error && <Alert tone="danger">{error}</Alert>}
        <TextField
          label="Istilah"
          placeholder="bunga biru"
          hint="Tanpa ukuran dan jumlah"
          autoComplete="off"
          autoCapitalize="none"
          maxLength={60}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Combobox
          label="Artinya"
          placeholder="Pilih atau tulis nama barang"
          newLabel="Belum ada di Stok"
          error={productError}
          options={choices.products.map((name) => ({ value: name, label: name }))}
          value={product}
          onValueChange={setProduct}
        />
        <Combobox
          label="Toko"
          placeholder="Pilih atau tulis nama toko"
          newLabel="Toko baru"
          error={shopError}
          options={choices.shops.map(({ id, name }) => ({ value: id, label: name }))}
          value={shop}
          onValueChange={setShop}
        />
        {replaced && (
          <Alert tone="warning">
            {replaced.customerName} sudah memakai istilah ini untuk {replaced.productName}. Artinya
            akan diganti.
          </Alert>
        )}
      </form>
    </Modal>
  );
}
