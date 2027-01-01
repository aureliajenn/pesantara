"use client";

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { changeApprovedOrder, previewApprovedOrder } from "@/app/(sales)/pesanan/actions";
import { AmountRow } from "@/components/chat/amount-row";
import { PlusIcon } from "@/components/icons";
import {
  OrderLineFields,
  quantityError,
  toNumber,
  type OrderLineDraft,
} from "@/components/orders/order-line-fields";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";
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
  const [lines, setLines] = useState<OrderLineDraft[]>(() =>
    order.lines.map(({ sku, quantity }) => ({ id: sku, sku, quantity: String(quantity) })),
  );
  const [itemOptions, setItemOptions] = useState(initialOptions);
  const [preview, setPreview] = useState<Order | null>(order);
  const [calculating, setCalculating] = useState(false);
  const [problem, setProblem] = useState<keyof typeof PROBLEMS | null>(null);
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [saving, startSaving] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latestRequest = useRef(0);
  const addedCount = useRef(0);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const formId = useId();

  useEffect(() => () => clearTimeout(timer.current), []);

  const usedSkus = lines.map((line) => line.sku);
  const nextItem = itemOptions.find(
    (option) => option.freeStock > 0 && !usedSkus.includes(option.sku),
  );

  function toChange(drafts: OrderLineDraft[]): OrderChangeLine[] | null {
    if (!drafts.length || drafts.some((line) => quantityError(line, itemOptions))) return null;
    return drafts.map(({ sku, quantity }) => ({ sku, quantity: toNumber(quantity) }));
  }

  const change = toChange(lines);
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

  function update(next: OrderLineDraft[]) {
    clearTimeout(timer.current);
    latestRequest.current++;
    setLines(next);
    setProblem(null);
    const nextChange = toChange(next);
    setCalculating(nextChange !== null);
    if (nextChange) timer.current = setTimeout(() => calculate(nextChange), PREVIEW_DELAY_MS);
    else setPreview(null);
  }

  function addLine() {
    if (!nextItem) return;
    const id = `new-${++addedCount.current}`;
    update([...lines, { id, sku: nextItem.sku, quantity: "1" }]);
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
        if (saved) return onBack();
        setProblem("STOCK");
        await calculate(change);
      } catch {
        setProblem("SAVE");
      }
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Ubah pesanan ${orderNumber}`}
      description={order.customerName}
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
        <fieldset disabled={saving} className="grid min-w-0 grid-cols-1 gap-5">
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
          <ul className="grid grid-cols-1 gap-4 *:first:border-t-0 *:first:pt-0">
            {lines.map((line, index) => {
              const priced = preview?.lines.find(({ sku }) => sku === line.sku);
              return (
                <OrderLineFields
                  key={line.id}
                  line={line}
                  position={index + 1}
                  itemOptions={itemOptions}
                  usedSkus={usedSkus}
                  autoFocus={index === 0 || line.id.startsWith("new-")}
                  onChange={(values) =>
                    update(
                      lines.map((other) => (other.id === line.id ? { ...other, ...values } : other)),
                    )
                  }
                  onRemove={() => {
                    update(lines.filter((other) => other.id !== line.id));
                    addButtonRef.current?.focus();
                  }}
                >
                  {priced && (
                    <p
                      className={`text-right text-small text-muted ${calculating ? "opacity-50" : ""}`}
                    >
                      {formatRupiah(priced.unitPrice)}/buah
                      {priced.offerPercent > 0 && `, diskon tawaran ${priced.offerPercent}%`},{" "}
                      {formatRupiah(priced.amount)}
                    </p>
                  )}
                </OrderLineFields>
              );
            })}
          </ul>
          {!lines.length && (
            <Alert tone="warning">
              Sisakan paling sedikit satu barang. Untuk menghapus semuanya, pilih Batalkan pesanan.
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
          {preview ? (
            <dl
              aria-busy={calculating}
              className={`grid gap-2 border-t border-border pt-4 ${calculating ? "opacity-50" : ""}`}
            >
              <AmountRow label="Subtotal" amount={preview.subtotal} />
              <AmountRow
                label={`Potongan ${order.customerName} ${order.discountPercent}%`}
                amount={-preview.discountAmount}
              />
              <AmountRow
                label={changed ? "Total baru" : "Total"}
                amount={preview.total}
                className="text-heading font-bold"
              />
            </dl>
          ) : (
            !problem && (
              <p role="status" className="border-t border-border pt-4 text-muted">
                {calculating ? "Menghitung total…" : "Total dihitung setelah semua isian benar."}
              </p>
            )
          )}
          <Switch
            label="Kirim pesan ke pelanggan"
            checked={notifyCustomer}
            onChange={(event) => setNotifyCustomer(event.target.checked)}
          />
          {notifyCustomer && changed && preview && (
            <p
              className={`rounded-xl bg-background p-4 ${calculating ? "opacity-50" : ""}`}
            >
              {changedOrderMessage(preview)}
            </p>
          )}
        </fieldset>
      </form>
    </Modal>
  );
}
