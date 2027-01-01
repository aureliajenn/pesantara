"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { changeProduct } from "@/app/(sales)/stok/actions";
import {
  MAX_QUANTITY,
  STOCK_PROBLEMS,
  priceError,
  toWholeNumber,
  type StockProblem,
} from "@/components/stock/stock-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { TextField } from "@/components/ui/text-field";
import { formatRupiah } from "@/lib/format";
import type { StockItem } from "@/lib/types";

type ChangeProductProps = {
  item: StockItem;
  onSaved: (message: string) => void;
  onClose: () => void;
};

export function ChangeProduct({ item, onSaved, onClose }: ChangeProductProps) {
  const { sku, name, onHand, locked, freeStock } = item;
  const [quantityText, setQuantityText] = useState(String(onHand));
  const [priceText, setPriceText] = useState(String(item.price));
  const [problem, setProblem] = useState<StockProblem | null>(null);
  const [saving, startSaving] = useTransition();
  const formId = useId();

  const quantity = toWholeNumber(quantityText);
  const price = toWholeNumber(priceText);
  const quantityProblem = !quantityText.trim()
    ? undefined
    : !(quantity <= MAX_QUANTITY)
      ? "Isi jumlah dengan angka bulat."
      : quantity < locked
        ? `Minimal ${locked}, karena sudah terkunci untuk pesanan.`
        : undefined;
  const valid = !Number.isNaN(quantity) && price >= 1 && !quantityProblem && !priceError(priceText);
  const changed = quantity !== onHand || price !== item.price;

  function save(event: FormEvent) {
    event.preventDefault();
    if (!valid || !changed) return;
    setProblem(null);
    startSaving(async () => {
      try {
        const seen = { onHand, price: item.price };
        const result = await changeProduct({ sku, quantity, price, seen });
        if (result === "SAVED") onSaved(`${name} sudah diubah.`);
        else setProblem(result);
      } catch {
        setProblem("FAILED");
      }
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Ubah produk"
      description={`${name}, ${sku}`}
      footer={
        <>
          <Button disabled={saving} onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            form={formId}
            variant="primary"
            loading={saving}
            disabled={!valid || !changed}
          >
            Simpan perubahan
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={save} aria-label="Ubah produk" className="grid gap-5">
        {problem && <Alert tone="danger">{STOCK_PROBLEMS[problem]}</Alert>}
        <dl className="grid grid-cols-3 gap-4 rounded-xl bg-background p-4">
          {[
            { label: "Di gudang", value: onHand },
            { label: "Terkunci", value: locked },
            { label: "Stok bebas", value: freeStock },
          ].map(({ label, value }) => (
            <div key={label}>
              <dt className="text-small text-muted">{label}</dt>
              <dd className="text-emphasis font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="grid items-start gap-4 md:grid-cols-2">
          <TextField
            label="Jumlah di gudang"
            inputMode="numeric"
            autoComplete="off"
            maxLength={9}
            error={quantityProblem}
            value={quantityText}
            onChange={(event) => setQuantityText(event.target.value)}
          />
          <TextField
            label="Harga satuan (Rp)"
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            hint={price >= 1 ? formatRupiah(price) : undefined}
            error={priceError(priceText)}
            value={priceText}
            onChange={(event) => setPriceText(event.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}
