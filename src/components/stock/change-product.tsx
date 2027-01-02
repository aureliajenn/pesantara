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
import { StatBox } from "@/components/ui/stat-box";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, formatRupiah } from "@/lib/format";
import type { StockItem } from "@/lib/types";

type ChangeProductProps = {
  item: StockItem;
  onSaved: (message: string) => void;
  onClose: () => void;
};

export function ChangeProduct({ item, onSaved, onClose }: ChangeProductProps) {
  const { sku, name, onHand, locked, freeStock } = item;
  const [quantityText, setQuantityText] = useState(String(onHand));
  const [priceText, setPriceText] = useState(formatNumber(item.price));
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
        ? `Minimal ${locked} buah, karena sudah terkunci untuk pesanan.`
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
        const changes = [
          quantity !== onHand && `stok ${quantity} buah`,
          price !== item.price && `harga ${formatRupiah(price)}`,
        ].filter(Boolean);
        if (result === "SAVED") onSaved(`${name} diubah, ${changes.join(", ")}.`);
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
        <div>
          <p className="text-emphasis font-semibold">{name}</p>
          <p className="text-small text-muted">{sku}</p>
        </div>
        <div className="grid grid-cols-2 items-start gap-3">
          <TextField
            label="Stok di gudang"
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
            error={priceError(priceText)}
            value={priceText}
            onChange={(event) => setPriceText(event.target.value)}
          />
        </div>
        {valid && quantity !== onHand && (
          <StatBox
            stats={[
              { label: "Stok sekarang", value: `${onHand} buah` },
              { label: "Setelah diubah", value: `${quantity} buah` },
              { label: "Stok bebas", value: `${freeStock + quantity - onHand} buah` },
            ]}
          />
        )}
      </form>
    </Modal>
  );
}
