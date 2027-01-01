"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { createProduct, receiveStock } from "@/app/(sales)/stok/actions";
import {
  MAX_QUANTITY,
  STOCK_PROBLEMS,
  priceError,
  toWholeNumber,
  type StockProblem,
} from "@/components/stock/stock-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Combobox, type ComboboxValue } from "@/components/ui/combobox";
import { Modal } from "@/components/ui/modal";
import { TextField } from "@/components/ui/text-field";
import { formatRupiah } from "@/lib/format";
import type { StockItem } from "@/lib/types";

const SKU_PATTERN = /^[a-z0-9-]{3,20}$/i;

type AddProductProps = {
  items: StockItem[];
  onSaved: (message: string) => void;
  onClose: () => void;
};

export function AddProduct({ items, onSaved, onClose }: AddProductProps) {
  const [product, setProduct] = useState<ComboboxValue>({ text: "", value: null });
  // The stock and price that sales sees while filling in the form.
  const [selected, setSelected] = useState<StockItem | null>(null);
  const [sku, setSku] = useState("");
  const [variant, setVariant] = useState("");
  const [quantityText, setQuantityText] = useState("");
  const [priceText, setPriceText] = useState("");
  const [problem, setProblem] = useState<StockProblem | null>(null);
  const [saving, startSaving] = useTransition();
  const formId = useId();

  const productName = product.text.trim();
  const isNew = productName !== "" && !selected;
  const quantity = toWholeNumber(quantityText);
  const price = toWholeNumber(priceText);
  const skuError =
    sku.trim() && !SKU_PATTERN.test(sku.trim())
      ? "Pakai 3 sampai 20 huruf, angka, atau tanda hubung."
      : undefined;
  const quantityProblem =
    quantityText.trim() && !(quantity >= 1 && quantity <= MAX_QUANTITY)
      ? "Isi jumlah minimal 1."
      : undefined;
  const valid =
    productName !== "" &&
    quantity >= 1 &&
    !quantityProblem &&
    price >= 1 &&
    !priceError(priceText) &&
    (selected !== null || (sku.trim() !== "" && !skuError && variant.trim() !== ""));

  function chooseProduct(next: ComboboxValue) {
    const item = items.find((other) => other.sku === next.value) ?? null;
    setProblem(null);
    setProduct(next);
    if (item?.sku === selected?.sku) return;
    setSelected(item);
    setPriceText(item ? String(item.price) : "");
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    setProblem(null);
    startSaving(async () => {
      try {
        const result = selected
          ? await receiveStock({
              sku: selected.sku,
              quantity,
              price,
              seen: { onHand: selected.onHand, price: selected.price },
            })
          : await createProduct({ sku, productName, variant, price, quantity });
        if (result !== "SAVED") return setProblem(result);
        onSaved(
          selected
            ? `${selected.name} bertambah ${quantity} buah.`
            : `${productName} ${variant.trim()} sudah ditambahkan.`,
        );
      } catch {
        setProblem("FAILED");
      }
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Tambah produk"
      footer={
        <>
          <Button disabled={saving} onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={formId} variant="primary" loading={saving} disabled={!valid}>
            {isNew ? "Tambah produk" : "Tambah stok"}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={save} aria-label="Tambah produk" className="grid gap-5">
        {problem && <Alert tone="danger">{STOCK_PROBLEMS[problem]}</Alert>}
        <Combobox
          label="Produk"
          placeholder="Pilih atau tulis nama produk"
          newLabel="Produk baru"
          options={items.map(({ sku, name, onHand }) => ({
            value: sku,
            label: name,
            detail: `${onHand} buah`,
          }))}
          value={product}
          onValueChange={chooseProduct}
        />
        {isNew && (
          <div className="grid items-start gap-4 md:grid-cols-2">
            <TextField
              label="Varian"
              placeholder="King"
              autoComplete="off"
              maxLength={60}
              value={variant}
              onChange={(event) => setVariant(event.target.value)}
            />
            <TextField
              label="SKU"
              placeholder="SPR-ABC-180"
              autoComplete="off"
              autoCapitalize="characters"
              maxLength={20}
              error={skuError}
              value={sku}
              onChange={(event) => setSku(event.target.value.toUpperCase())}
            />
          </div>
        )}
        <div className="grid items-start gap-4 md:grid-cols-2">
          <TextField
            label="Jumlah yang masuk"
            inputMode="numeric"
            autoComplete="off"
            maxLength={9}
            hint={selected ? `Sekarang ${selected.onHand} buah di gudang` : undefined}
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
