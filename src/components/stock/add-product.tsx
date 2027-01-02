"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { createProduct, receiveStock } from "@/app/(sales)/stok/actions";
import { NewProductFields, skuError } from "@/components/stock/new-product-fields";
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
import { StatBox } from "@/components/ui/stat-box";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, formatRupiah } from "@/lib/format";
import type { StockItem } from "@/lib/types";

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
  const takenSkus = items.map((item) => item.sku);
  const quantityProblem =
    quantityText.trim() && !(quantity >= 1 && quantity <= MAX_QUANTITY)
      ? "Isi jumlah minimal 1."
      : undefined;
  const added = quantity >= 1 && !quantityProblem ? quantity : 0;
  const valid =
    productName !== "" &&
    quantity >= 1 &&
    !quantityProblem &&
    price >= 1 &&
    !priceError(priceText) &&
    (selected !== null ||
      (sku.trim() !== "" && !skuError(sku, takenSkus) && variant.trim() !== ""));

  function chooseProduct(next: ComboboxValue) {
    const item = items.find((other) => other.sku === next.value) ?? null;
    setProblem(null);
    setProduct(next);
    if (item?.sku === selected?.sku) return;
    setSelected(item);
    setPriceText(item ? formatNumber(item.price) : "");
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
            ? `Stok ${selected.name} bertambah ${quantity} buah${price === selected.price ? "" : `, harga menjadi ${formatRupiah(price)}`}.`
            : `${productName} ${variant.trim()} ditambahkan dengan stok ${quantity} buah.`,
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
      bodyClassName="min-h-98"
      footer={
        <>
          <Button disabled={saving} onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={formId} variant="primary" loading={saving} disabled={!valid}>
            Tambah produk
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={save} aria-label="Tambah produk" className="grid gap-5">
        {problem && <Alert tone="danger">{STOCK_PROBLEMS[problem]}</Alert>}
        <Combobox
          label="Nama produk"
          placeholder="Ketik atau pilih produk"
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
          <NewProductFields
            sku={sku}
            onSkuChange={setSku}
            variant={variant}
            onVariantChange={setVariant}
            takenSkus={takenSkus}
          />
        )}
        <div className="grid grid-cols-2 items-start gap-3">
          <TextField
            label="Jumlah masuk"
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
        {selected && added > 0 && (
          <StatBox
            stats={[
              { label: "Stok sekarang", value: `${selected.onHand} buah` },
              { label: "Setelah ditambah", value: `${selected.onHand + added} buah` },
              { label: "Stok bebas", value: `${selected.freeStock + added} buah` },
            ]}
          />
        )}
      </form>
    </Modal>
  );
}
