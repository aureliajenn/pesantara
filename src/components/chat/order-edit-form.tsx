"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { previewEdit, saveEdit } from "@/app/(sales)/chat/actions";
import { AmountRow } from "@/components/chat/amount-row";
import { PlusIcon, TrashIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatRupiah } from "@/lib/format";
import type { OrderCard, OrderEdit } from "@/lib/types";

const PREVIEW_DELAY_MS = 300;

type OrderEditFormProps = {
  card: OrderCard;
  customerId: string;
  customerName: string;
  discountPercent: number;
  onClose: () => void;
};

// Numbers stay as text so a field can be empty while typing.
type FormState = {
  lines: { id: string; sku: string; quantity: string }[];
  offers: { sku: string; itemName: string; percent: string }[];
  note: string;
};

function toNumber(text: string) {
  return /^\d{1,6}$/.test(text.trim()) ? Number(text) : NaN;
}

export function OrderEditForm({
  card,
  customerId,
  customerName,
  discountPercent,
  onClose,
}: OrderEditFormProps) {
  const [form, setForm] = useState<FormState>(() => ({
    lines: card.lines.map(({ id, sku, quantity }) => ({
      id,
      sku,
      quantity: quantity > 0 ? String(quantity) : "",
    })),
    offers: card.offers.map(({ sku, itemName, discountPercent: percent }) => ({
      sku,
      itemName,
      percent: String(percent),
    })),
    note: card.note ?? "",
  }));
  const [preview, setPreview] = useState<OrderCard | null>(card);
  const [calculating, setCalculating] = useState(false);
  const [problem, setProblem] = useState<"CALCULATE" | "CHANGED" | "SAVE" | null>(null);
  const [saving, startSaving] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latestRequest = useRef(0);
  const addedCount = useRef(0);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const { itemOptions, maxOfferPercent } = card;
  const usedSkus = form.lines.map((line) => line.sku);
  const nextItem = itemOptions.find(
    (option) => option.freeStock > 0 && !usedSkus.includes(option.sku),
  );

  function quantityError({ sku, quantity }: FormState["lines"][number]) {
    const freeStock = itemOptions.find((option) => option.sku === sku)?.freeStock ?? 0;
    if (freeStock < 1) return "Stok habis. Ganti atau hapus barang ini.";
    const value = toNumber(quantity);
    if (!(value >= 1)) return "Isi jumlah minimal 1.";
    if (value > freeStock) return `Stok tersedia ${freeStock} buah.`;
  }

  function percentError(percent: string) {
    return toNumber(percent) <= maxOfferPercent ? undefined : `Isi 0 sampai ${maxOfferPercent}.`;
  }

  function toEdit(state: FormState): OrderEdit | null {
    const invalid =
      !state.lines.length ||
      state.lines.some((line) => quantityError(line)) ||
      state.offers.some((offer) => percentError(offer.percent));
    if (invalid) return null;
    return {
      lines: state.lines.map((line) => ({ ...line, quantity: toNumber(line.quantity) })),
      offers: state.offers.map(({ sku, percent }) => ({ sku, percent: toNumber(percent) })),
      note: state.note,
    };
  }

  const edit = toEdit(form);

  function calculate(state: FormState, delay = PREVIEW_DELAY_MS) {
    clearTimeout(timer.current);
    const request = ++latestRequest.current;
    const nextEdit = toEdit(state);
    setProblem(null);
    setCalculating(nextEdit !== null);
    if (!nextEdit) {
      setPreview(null);
      return;
    }
    timer.current = setTimeout(async () => {
      try {
        const result = await previewEdit({ customerId, edit: nextEdit });
        if (request !== latestRequest.current) return;
        setPreview(result);
        if (!result) setProblem("CHANGED");
      } catch {
        if (request !== latestRequest.current) return;
        setPreview(null);
        setProblem("CALCULATE");
      }
      setCalculating(false);
    }, delay);
  }

  function change(next: FormState) {
    setForm(next);
    calculate(next);
  }

  function changeLine(id: string, values: Partial<FormState["lines"][number]>) {
    change({
      ...form,
      lines: form.lines.map((line) => (line.id === id ? { ...line, ...values } : line)),
    });
  }

  function addLine() {
    if (!nextItem) return;
    const id = `new-${++addedCount.current}`;
    change({ ...form, lines: [...form.lines, { id, sku: nextItem.sku, quantity: "1" }] });
  }

  function removeLine(id: string) {
    change({ ...form, lines: form.lines.filter((line) => line.id !== id) });
    addButtonRef.current?.focus();
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!edit || calculating || !preview) return;
    setProblem(null);
    startSaving(async () => {
      try {
        if (await saveEdit({ customerId, edit })) onClose();
        else setProblem("CHANGED");
      } catch {
        setProblem("SAVE");
      }
    });
  }

  return (
    <form
      onSubmit={save}
      aria-label="Ubah pesanan"
      className="mt-2 rounded-panel border border-border-strong bg-surface shadow-sm"
    >
      <fieldset disabled={saving} className="grid min-w-0 grid-cols-1 gap-5 p-4 lg:p-5">
        <h3 className="text-heading font-semibold">Ubah pesanan</h3>
        <ul className="grid grid-cols-1 gap-4">
          {form.lines.map((line, index) => {
            const previewLine = preview?.lines.find(({ id }) => id === line.id);
            const customerWords = card.lines.find(({ id }) => id === line.id)?.customerWords;
            return (
              <li key={line.id} className="grid grid-cols-1 gap-3 border-t border-border pt-4">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 md:grid-cols-[minmax(0,1fr)_6.5rem_auto]">
                  <SelectField
                    label="Barang dan ukuran"
                    className="col-span-2 md:col-span-1"
                    autoFocus={index === 0 || line.id.startsWith("new-")}
                    options={itemOptions.map((option) => ({
                      value: option.sku,
                      label: option.freeStock > 0 ? option.itemName : `${option.itemName} (habis)`,
                      disabled:
                        option.sku !== line.sku &&
                        (option.freeStock < 1 || usedSkus.includes(option.sku)),
                    }))}
                    value={line.sku}
                    onChange={(event) => changeLine(line.id, { sku: event.target.value })}
                  />
                  <TextField
                    label="Jumlah"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={6}
                    error={quantityError(line)}
                    value={line.quantity}
                    onChange={(event) => changeLine(line.id, { quantity: event.target.value })}
                  />
                  <Button
                    variant="danger"
                    iconOnly
                    aria-label={`Hapus barang ${index + 1}`}
                    className="mt-6.5 self-start"
                    onClick={() => removeLine(line.id)}
                  >
                    <TrashIcon />
                  </Button>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-small text-muted">
                  <span>{customerWords && `Pesan pelanggan: ${customerWords}`}</span>
                  {previewLine?.sku === line.sku && (
                    <span className={calculating ? "opacity-50" : undefined}>
                      {formatRupiah(previewLine.unitPrice)}/buah, {formatRupiah(previewLine.amount)}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {!form.lines.length && (
          <Alert tone="warning">
            Pesanan harus berisi paling sedikit satu barang. Kalau tidak jadi, pilih Batal lalu
            Tolak &amp; tutup.
          </Alert>
        )}
        <Button
          ref={addButtonRef}
          className="justify-self-start"
          leadingIcon={<PlusIcon />}
          disabled={!nextItem}
          onClick={addLine}
        >
          Tambah barang
        </Button>
        <TextField
          label="Catatan pesanan"
          placeholder="Kirim tanggal 5"
          maxLength={200}
          value={form.note}
          onChange={(event) => setForm({ ...form, note: event.target.value })}
        />
        {form.offers.length > 0 && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl bg-background p-4">
            <h4 className="text-emphasis font-semibold">Tawaran stok lama</h4>
            <ul className="grid grid-cols-1 gap-4">
              {form.offers.map((offer) => {
                const price = preview?.offers.find(({ sku }) => sku === offer.sku)?.offerPrice;
                return (
                  <li key={offer.sku} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2">
                    <p className="col-span-2 font-medium">
                      {offer.itemName}
                      {price !== undefined && (
                        <span className={`font-normal text-muted ${calculating ? "opacity-50" : ""}`}>
                          , {formatRupiah(price)}/buah
                        </span>
                      )}
                    </p>
                    <TextField
                      label={`Diskon %, maks. ${maxOfferPercent}`}
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={2}
                      error={percentError(offer.percent)}
                      value={offer.percent}
                      onChange={(event) =>
                        change({
                          ...form,
                          offers: form.offers.map((other) =>
                            other.sku === offer.sku
                              ? { ...other, percent: event.target.value }
                              : other,
                          ),
                        })
                      }
                    />
                    <Button
                      variant="danger"
                      iconOnly
                      aria-label={`Hapus tawaran ${offer.itemName}`}
                      className="mt-6.5 self-start"
                      onClick={() => {
                        change({
                          ...form,
                          offers: form.offers.filter((other) => other.sku !== offer.sku),
                        });
                        addButtonRef.current?.focus({ preventScroll: true });
                      }}
                    >
                      <TrashIcon />
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {preview ? (
          <dl
            aria-busy={calculating}
            className={`grid gap-2 border-t border-border pt-4 ${calculating ? "opacity-50" : ""}`}
          >
            <AmountRow label="Subtotal" amount={preview.subtotal} />
            <AmountRow
              label={`Potongan ${customerName} ${discountPercent}%`}
              amount={-preview.discountAmount}
            />
            <AmountRow label="Total" amount={preview.total} className="text-heading font-bold" />
          </dl>
        ) : (
          !problem && (
            <p role="status" className="border-t border-border pt-4 text-muted">
              {calculating
                ? "Menghitung total…"
                : "Total dihitung setelah semua isian benar."}
            </p>
          )
        )}
      </fieldset>
      <div className="sticky bottom-0 grid gap-3 rounded-b-panel border-t border-border-strong bg-surface p-3 lg:px-5">
        {problem === "CALCULATE" && (
          <Alert tone="danger" action={<Button onClick={() => calculate(form, 0)}>Hitung ulang</Button>}>
            Harga belum bisa dihitung.
          </Alert>
        )}
        {problem === "CHANGED" && (
          <Alert tone="danger">Stok berubah. Periksa kembali barang dan jumlahnya.</Alert>
        )}
        {problem === "SAVE" && <Alert tone="danger">Perubahan belum tersimpan. Coba lagi.</Alert>}
        <div className="flex gap-2">
          <Button className="flex-1" disabled={saving} onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            className="flex-1"
            loading={saving}
            disabled={!edit || !preview || calculating}
          >
            Simpan perubahan
          </Button>
        </div>
      </div>
    </form>
  );
}
