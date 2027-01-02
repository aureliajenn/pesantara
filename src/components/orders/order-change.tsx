"use client";

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { changeApprovedOrder, previewApprovedOrder } from "@/app/(sales)/pesanan/actions";
import { AmountRow } from "@/components/chat/amount-row";
import { useNotice } from "@/components/layout/notice";
import { NotifyCustomer } from "@/components/orders/notify-customer";
import { toNumber } from "@/components/orders/order-line-fields";
import { OrderPopup, OrderSection } from "@/components/orders/order-popup";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatRupiah } from "@/lib/format";
import { changedOrderMessage } from "@/lib/order-messages";
import type { ItemOption, Order, OrderChangeLine } from "@/lib/types";

const PREVIEW_DELAY_MS = 300;

const PROBLEMS = {
  CALCULATE: "Harga belum bisa dihitung.",
  LOCKED: "Pesanan ini sudah dikirim atau dibatalkan, jadi tidak bisa diubah lagi.",
  STOCK: "Stok berubah. Periksa kembali barang dan jumlahnya.",
  SAVE: "Perubahan belum tersimpan. Coba lagi.",
};

// The amount stays as text so the field can be empty while typing. 0 takes the item out.
type LineDraft = { sku: string; quantity: string; added?: boolean };

function lineError({ sku, quantity }: LineDraft, itemOptions: ItemOption[]) {
  const value = toNumber(quantity);
  if (!(value >= 0)) return "Isi angka bulat.";
  const freeStock = itemOptions.find((option) => option.sku === sku)?.freeStock ?? 0;
  if (value > freeStock) return `Tersedia ${freeStock} buah.`;
}

type OrderChangeProps = {
  order: Order;
  initialOptions: ItemOption[];
  onBack: () => void;
  onClose: () => void;
};

function signature(lines: OrderChangeLine[]) {
  return lines
    .map(({ sku, quantity }) => `${sku}:${quantity}`)
    .sort()
    .join();
}

export function OrderChange({ order, initialOptions, onBack, onClose }: OrderChangeProps) {
  const { orderNumber } = order;
  const { showNotice } = useNotice();
  const [lines, setLines] = useState<LineDraft[]>(() =>
    order.lines.map(({ sku, quantity }) => ({ sku, quantity: String(quantity) })),
  );
  const [itemOptions, setItemOptions] = useState(initialOptions);
  const [preview, setPreview] = useState<Order | null>(order);
  const [calculating, setCalculating] = useState(false);
  const [problem, setProblem] = useState<keyof typeof PROBLEMS | null>(null);
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [saving, startSaving] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latestRequest = useRef(0);
  const formId = useId();

  useEffect(() => () => clearTimeout(timer.current), []);

  function toChange(drafts: LineDraft[]): OrderChangeLine[] | null {
    if (drafts.some((line) => lineError(line, itemOptions))) return null;
    const kept = drafts
      .map(({ sku, quantity }) => ({ sku, quantity: toNumber(quantity) }))
      .filter(({ quantity }) => quantity > 0);
    return kept.length ? kept : null;
  }

  const change = toChange(lines);
  const isEmpty = lines.every(({ quantity }) => toNumber(quantity) === 0);
  const changed = change !== null && signature(change) !== signature(order.lines);

  async function calculate(nextLines: OrderChangeLine[]) {
    const request = ++latestRequest.current;
    setCalculating(true);
    try {
      const result = await previewApprovedOrder({ orderNumber, lines: nextLines });
      if (request !== latestRequest.current) return;
      setPreview(result?.order ?? null);
      if (result) setItemOptions(result.itemOptions);
      if (!result?.order) setProblem(result ? "STOCK" : "LOCKED");
    } catch {
      if (request !== latestRequest.current) return;
      setPreview(null);
      setProblem("CALCULATE");
    }
    setCalculating(false);
  }

  function update(next: LineDraft[]) {
    clearTimeout(timer.current);
    latestRequest.current++;
    setLines(next);
    setProblem(null);
    const nextChange = toChange(next);
    setCalculating(nextChange !== null);
    if (nextChange) timer.current = setTimeout(() => calculate(nextChange), PREVIEW_DELAY_MS);
    else setPreview(null);
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!change || !changed || !preview || calculating) return;
    setProblem(null);
    startSaving(async () => {
      try {
        const saved = await changeApprovedOrder({
          orderNumber,
          lines: change,
          expectedTotal: preview.total,
          notifyCustomer,
        });
        if (saved) {
          onBack();
          const sent = notifyCustomer ? " dan pesan terkirim" : "";
          showNotice(`Pesanan ${orderNumber} diubah${sent}.`);
          return;
        }
        setProblem("STOCK");
        await calculate(change);
      } catch {
        setProblem("SAVE");
      }
    });
  }

  const choices = itemOptions.filter(
    ({ sku, freeStock }) => freeStock > 0 && !lines.some((line) => line.sku === sku),
  );

  return (
    <OrderPopup
      order={order}
      onClose={onClose}
      footer={
        <>
          <Button disabled={saving} onClick={onBack}>
            Kembali
          </Button>
          <Button
            type="submit"
            form={formId}
            variant="primary"
            loading={saving}
            disabled={!changed || !preview || calculating}
          >
            Simpan perubahan
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={save} aria-label="Ubah pesanan">
        <fieldset disabled={saving} className="min-w-0">
          <OrderSection title="Ubah pesanan">
            {problem && (
              <Alert
                tone="danger"
                action={
                  problem === "CALCULATE" &&
                  change && (
                    <Button
                      onClick={() => {
                        setProblem(null);
                        calculate(change);
                      }}
                    >
                      Hitung ulang
                    </Button>
                  )
                }
              >
                {PROBLEMS[problem]}
              </Alert>
            )}
            <ul className="grid grid-cols-1 gap-3">
              {lines.map((line, index) => {
                const priced = [...(preview?.lines ?? []), ...order.lines].find(
                  ({ sku }) => sku === line.sku,
                );
                const itemName = itemOptions.find(({ sku }) => sku === line.sku)?.itemName;
                return (
                  <li key={line.sku} className="flex items-start justify-between gap-4">
                    <div className="min-w-0 pt-6">
                      <p className="font-semibold">{itemName ?? priced?.itemName}</p>
                      {priced && (
                        <p className="text-small text-muted">
                          {formatRupiah(priced.unitPrice)}/buah
                          {priced.offerPercent > 0 && `, diskon tawaran ${priced.offerPercent}%`}
                        </p>
                      )}
                    </div>
                    <TextField
                      label="Jumlah"
                      aria-label={`Jumlah ${itemName ?? ""}`}
                      className="w-26 shrink-0"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={6}
                      autoFocus={index === 0 || line.added}
                      error={lineError(line, itemOptions)}
                      value={line.quantity}
                      onChange={(event) =>
                        update(
                          lines.map((other) =>
                            other.sku === line.sku
                              ? { ...other, quantity: event.target.value }
                              : other,
                          ),
                        )
                      }
                    />
                  </li>
                );
              })}
            </ul>
            <SelectField
              label="Tambah barang"
              placeholder="Pilih barang"
              options={choices.map(({ sku, itemName, freeStock }) => ({
                value: sku,
                label: `${itemName} (${freeStock} buah)`,
              }))}
              value=""
              onChange={(event) =>
                update([...lines, { sku: event.target.value, quantity: "1", added: true }])
              }
            />
            {isEmpty && (
              <Alert tone="warning">
                Sisakan paling sedikit satu barang. Untuk menghapus semuanya, pilih Batalkan
                pesanan.
              </Alert>
            )}
            {preview ? (
              <dl aria-busy={calculating} className={calculating ? "opacity-50" : ""}>
                <AmountRow label="Total baru" amount={preview.total} className="font-semibold" />
              </dl>
            ) : (
              !problem &&
              !isEmpty && (
                <p role="status" className="text-muted">
                  {calculating ? "Menghitung total…" : "Total dihitung setelah semua isian benar."}
                </p>
              )
            )}
            <NotifyCustomer
              checked={notifyCustomer}
              onCheckedChange={setNotifyCustomer}
              message={changed && preview ? changedOrderMessage(preview) : undefined}
              busy={calculating}
            />
          </OrderSection>
        </fieldset>
      </form>
    </OrderPopup>
  );
}
