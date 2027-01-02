"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { approveEdit, previewEdit, saveEdit } from "@/app/(sales)/chat/actions";
import { CardHeading } from "@/components/chat/card-heading";
import { CardStatus } from "@/components/chat/card-status";
import { LineItem, OfferItem, OfferList, OrderTotals } from "@/components/chat/order-card-parts";
import { useNotice } from "@/components/layout/notice";
import { CheckIcon, PlusIcon, PromotionIcon } from "@/components/icons";
import {
  OrderLineFields,
  quantityError,
  toNumber,
  type OrderLineDraft,
} from "@/components/orders/order-line-fields";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { RemoveButton } from "@/components/ui/remove-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Switch } from "@/components/ui/switch";
import { TextField } from "@/components/ui/text-field";
import type { OrderCard, OrderCardLine, OrderEdit } from "@/lib/types";

const PREVIEW_DELAY_MS = 300;

type OrderEditFormProps = {
  card: OrderCard;
  customerId: string;
  customerName: string;
  discountPercent: number;
  rememberTerm: boolean;
  onRememberTermChange: (remember: boolean) => void;
  onClose: () => void;
};

// Numbers stay as text so a field can be empty while typing.
type FormState = {
  lines: OrderLineDraft[];
  offers: { sku: string; percent: string }[];
  note: string;
};

export function OrderEditForm({
  card,
  customerId,
  customerName,
  discountPercent,
  rememberTerm,
  onRememberTermChange,
  onClose,
}: OrderEditFormProps) {
  const [form, setForm] = useState<FormState>(() => ({
    lines: card.lines.map(({ id, sku, quantity }) => ({
      id,
      sku,
      quantity: quantity > 0 ? String(quantity) : "",
    })),
    offers: card.offers.map(({ sku, discountPercent: percent }) => ({
      sku,
      percent: String(percent),
    })),
    note: card.note ?? "",
  }));
  const [preview, setPreview] = useState<OrderCard | null>(card);
  const [calculating, setCalculating] = useState(false);
  const [problem, setProblem] = useState<"CALCULATE" | "CHANGED" | "SAVE" | null>(null);
  const [running, setRunning] = useState<"save" | "approve">("save");
  const { showNotice } = useNotice();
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

  function percentError(percent: string) {
    return toNumber(percent) <= maxOfferPercent ? undefined : `Isi 0 sampai ${maxOfferPercent}.`;
  }

  function toEdit(state: FormState): OrderEdit | null {
    const invalid =
      !state.lines.length ||
      state.lines.some((line) => quantityError(line, itemOptions)) ||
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

  function changeLine(id: string, values: Partial<OrderLineDraft>) {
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

  const ready = edit !== null && preview !== null && !calculating;

  function run(action: "save" | "approve") {
    if (!edit || !preview || calculating) return;
    setProblem(null);
    setRunning(action);
    startSaving(async () => {
      try {
        const done =
          action === "save"
            ? await saveEdit({ customerId, edit })
            : await approveEdit({ customerId, edit, revision: preview.revision, rememberTerm });
        if (!done) setProblem("CHANGED");
        else if (action === "save") {
          onClose();
          showNotice("Perubahan disimpan.");
        } else showNotice(`Pesanan ${done} dibuat.`);
      } catch {
        setProblem("SAVE");
      }
    });
  }

  function save(event: FormEvent) {
    event.preventDefault();
    run("save");
  }

  // Shows the chosen item while its new price is still being calculated.
  function cardLine(line: OrderLineDraft): OrderCardLine | null {
    const known = [...(preview?.lines ?? []), ...card.lines].find(
      ({ id, sku }) => id === line.id && sku === line.sku,
    );
    return known ?? null;
  }

  const { termToRemember } = preview ?? card;

  return (
    <form
      onSubmit={save}
      aria-label="Ubah pesanan"
      className="mt-2 rounded-panel border border-border-strong bg-surface shadow-[0_4px_16px_rgb(70_120_190/0.08)]"
    >
      <CardStatus icon={<CheckIcon className="text-success" />}>Draf siap dicek</CardStatus>
      <fieldset disabled={saving} className="grid min-w-0 grid-cols-1 gap-5 p-4 lg:p-5">
        <div className="grid grid-cols-1 gap-4">
          <CardHeading title="Rincian pesanan" customerId={customerId} label="ORDER" />
          {card.fromPromotion && (
            <StatusBadge tone="info" icon={<PromotionIcon />}>
              Dari promosi
            </StatusBadge>
          )}
          <ul className={`grid grid-cols-1 gap-4 ${calculating ? "[&_h4+span]:opacity-50" : ""}`}>
            {form.lines.map((line, index) => {
              const shown = cardLine(line);
              const fields = (
                <OrderLineFields
                  line={line}
                  position={index + 1}
                  itemOptions={itemOptions}
                  usedSkus={usedSkus}
                  autoFocus={index === 0 || line.id.startsWith("new-")}
                  onChange={(values) => changeLine(line.id, values)}
                  onRemove={() => removeLine(line.id)}
                />
              );
              return shown ? (
                <LineItem key={line.id} line={shown}>
                  {fields}
                </LineItem>
              ) : (
                <li key={line.id} className="grid gap-2 border-t border-border pt-4">
                  <h4 className="text-emphasis font-semibold">
                    {itemOptions.find(({ sku }) => sku === line.sku)?.itemName}
                  </h4>
                  {fields}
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
            onChange={(event) => change({ ...form, note: event.target.value })}
          />
          {preview ? (
            <OrderTotals
              card={preview}
              customerName={customerName}
              discountPercent={discountPercent}
              busy={calculating}
            />
          ) : (
            !problem && (
              <p role="status" className="border-t border-border pt-4 text-muted">
                {calculating ? "Menghitung total…" : "Total dihitung setelah semua isian benar."}
              </p>
            )
          )}
        </div>
        {form.offers.length > 0 && (
          <OfferList>
            {form.offers.map(({ sku, percent }) => {
              const offer = [...(preview?.offers ?? []), ...card.offers].find(
                (other) => other.sku === sku,
              );
              return (
                offer && (
                  <OfferItem key={sku} offer={offer}>
                    <div className="flex flex-wrap items-start gap-3">
                      <TextField
                        label={`Diskon, maks. ${maxOfferPercent}%`}
                        className="w-40"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={2}
                        error={percentError(percent)}
                        value={percent}
                        onChange={(event) =>
                          change({
                            ...form,
                            offers: form.offers.map((other) =>
                              other.sku === sku ? { ...other, percent: event.target.value } : other,
                            ),
                          })
                        }
                      />
                      <RemoveButton
                        label={`Hapus tawaran ${offer.itemName}`}
                        className="mt-6 self-start lg:min-h-9 lg:min-w-9"
                        onClick={() => {
                          change({
                            ...form,
                            offers: form.offers.filter((other) => other.sku !== sku),
                          });
                          addButtonRef.current?.focus({ preventScroll: true });
                        }}
                      />
                    </div>
                  </OfferItem>
                )
              );
            })}
          </OfferList>
        )}
        {termToRemember && (
          <Switch
            label={`Ingat “${termToRemember.term}” sebagai sebutan ${customerName} untuk ${termToRemember.productName}`}
            checked={rememberTerm}
            onChange={(event) => onRememberTermChange(event.target.checked)}
          />
        )}
      </fieldset>
      <div className="sticky bottom-0 grid gap-3 rounded-b-panel border-t border-border-strong bg-surface px-4 pt-3 pb-4 lg:px-5">
        {problem === "CALCULATE" && (
          <Alert
            tone="danger"
            action={<Button onClick={() => calculate(form, 0)}>Hitung ulang</Button>}
          >
            Harga belum bisa dihitung.
          </Alert>
        )}
        {problem === "CHANGED" && (
          <Alert tone="danger">
            Pesanan, stok, atau harga berubah. Periksa kembali barang dan jumlahnya.
          </Alert>
        )}
        {problem === "SAVE" && <Alert tone="danger">Perubahan belum tersimpan. Coba lagi.</Alert>}
        <div className="flex flex-wrap gap-2">
          <Button disabled={saving} onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={saving && running === "save"} disabled={saving || !ready}>
            Simpan
          </Button>
          <Button
            variant="primary"
            className="flex-auto"
            loading={saving && running === "approve"}
            disabled={saving || !ready}
            onClick={() => run("approve")}
          >
            Setujui pesanan
          </Button>
        </div>
      </div>
    </form>
  );
}
