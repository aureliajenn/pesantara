"use client";

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { priceItems } from "@/app/(sales)/promosi/actions";
import { PlusIcon, TrashIcon } from "@/components/icons";
import { MessagePreview } from "@/components/promotions/message-preview";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatRupiah } from "@/lib/format";
import { promotionMessage } from "@/lib/promotion-message";
import type {
  PromotionDraftItem,
  PromotionItem,
  PromotionProduct,
  PromotionShop,
} from "@/lib/types";

const MAX_ITEMS = 5;
const MAX_PERCENT = 15;
const DEFAULT_PERCENT = "10";
const PRICE_DELAY_MS = 300;

// The percentage stays as text so the field can be empty while typing.
type ItemDraft = { id: string; sku: string; percent: string };

type PromotionFormProps = {
  title: string;
  submitLabel: string;
  shops: PromotionShop[];
  products: PromotionProduct[];
  // Set when an existing promotion is changed: its shop cannot change.
  promotion?: { id: string; customerId: string };
  initialItems: PromotionDraftItem[];
  validUntil: string;
  // Returns false when the items can no longer be used.
  onSubmit: (customerId: string, items: PromotionDraftItem[]) => Promise<boolean>;
  onBack: () => void;
  onClose: () => void;
};

export function PromotionForm({
  title,
  submitLabel,
  shops,
  products,
  promotion,
  initialItems,
  validUntil,
  onSubmit,
  onBack,
  onClose,
}: PromotionFormProps) {
  const [customerId, setCustomerId] = useState(promotion?.customerId ?? "");
  const [items, setItems] = useState<ItemDraft[]>(() =>
    initialItems.length
      ? initialItems.map(({ sku, discountPercent }, index) => ({
          id: String(index),
          sku,
          percent: String(discountPercent),
        }))
      : [{ id: "0", sku: "", percent: DEFAULT_PERCENT }],
  );
  const [prices, setPrices] = useState<PromotionItem[]>([]);
  const [problem, setProblem] = useState<"CHANGED" | "FAILED" | null>(null);
  const [saving, startSaving] = useTransition();
  const addedCount = useRef(0);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const formId = useId();

  const shop = shops.find(({ id }) => id === customerId);
  const taken = (shop?.openItems ?? [])
    .filter(({ promotionId }) => promotionId !== promotion?.id)
    .map(({ sku }) => sku);
  const usedSkus = items.map(({ sku }) => sku);

  function unavailableReason({ sku, freeStock }: PromotionProduct) {
    if (freeStock < 1) return "stok habis";
    if (taken.includes(sku)) return "sudah ada di promosi lain";
  }

  function itemError({ sku }: ItemDraft) {
    const product = products.find((other) => other.sku === sku);
    const reason = product && unavailableReason(product);
    return reason && `Barang ini ${reason}. Pilih barang lain.`;
  }

  function percentError({ percent }: ItemDraft) {
    const valid = /^\d{1,2}$/.test(percent.trim()) && Number(percent) <= MAX_PERCENT;
    return valid ? undefined : `Isi 0 sampai ${MAX_PERCENT}.`;
  }

  const valid =
    shop?.acceptsPromotions &&
    items.length > 0 &&
    items.every((item) => item.sku && !itemError(item) && !percentError(item));
  const draft = items
    .filter((item) => item.sku && !percentError(item))
    .map(({ sku, percent }) => ({ sku, discountPercent: Number(percent) }));
  const draftKey = JSON.stringify(draft);

  useEffect(() => {
    const draftItems: PromotionDraftItem[] = JSON.parse(draftKey);
    if (!draftItems.length) return;
    let active = true;
    const timer = setTimeout(() => {
      priceItems(draftItems).then(
        (result) => active && setPrices(result),
        () => {},
      );
    }, PRICE_DELAY_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [draftKey]);

  function changeItem(id: string, values: Partial<ItemDraft>) {
    setProblem(null);
    setItems(items.map((item) => (item.id === id ? { ...item, ...values } : item)));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    setProblem(null);
    startSaving(async () => {
      try {
        if (!(await onSubmit(customerId, draft))) setProblem("CHANGED");
      } catch {
        setProblem("FAILED");
      }
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      description={promotion && shop?.name}
      size="lg"
      footer={
        <>
          <Button disabled={saving} onClick={onBack}>
            {promotion ? "Kembali" : "Batal"}
          </Button>
          <Button type="submit" form={formId} variant="primary" loading={saving} disabled={!valid}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={submit}
        aria-label={title}
        className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <fieldset disabled={saving} className="grid min-w-0 grid-cols-1 content-start gap-5">
          {problem && (
            <Alert tone="danger">
              {problem === "CHANGED"
                ? "Stok atau promosi toko ini berubah. Periksa kembali barangnya."
                : "Belum tersimpan. Periksa koneksi, lalu coba lagi."}
            </Alert>
          )}
          {!promotion && (
            <SelectField
              label="Toko"
              autoFocus
              placeholder="Pilih toko"
              options={shops.map(({ id, name, acceptsPromotions }) => ({
                value: id,
                label: acceptsPromotions ? name : `${name} (tidak menerima promosi)`,
                disabled: !acceptsPromotions,
              }))}
              value={customerId}
              onChange={(event) => {
                setProblem(null);
                setCustomerId(event.target.value);
              }}
            />
          )}
          <ul
            className={`grid grid-cols-1 gap-4 ${promotion ? "*:first:border-t-0 *:first:pt-0" : ""}`}
          >
            {items.map((item, index) => {
              const price = prices.find(
                ({ sku, discountPercent }) =>
                  sku === item.sku && String(discountPercent) === item.percent.trim(),
              );
              return (
                <li key={item.id} className="grid grid-cols-1 gap-2 border-t border-border pt-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 md:grid-cols-[minmax(0,1fr)_6.5rem_auto]">
                    <SelectField
                      label={`Barang ${index + 1}`}
                      className="col-span-2 md:col-span-1"
                      autoFocus={item.id.startsWith("new-")}
                      placeholder="Pilih barang"
                      error={itemError(item)}
                      options={products.map((product) => {
                        const reason = unavailableReason(product);
                        return {
                          value: product.sku,
                          label: `${product.itemName} (${reason ?? `${product.freeStock} buah, ${product.daysInWarehouse} hari`})`,
                          disabled:
                            product.sku !== item.sku &&
                            (reason !== undefined || usedSkus.includes(product.sku)),
                        };
                      })}
                      value={item.sku}
                      onChange={(event) => changeItem(item.id, { sku: event.target.value })}
                    />
                    <TextField
                      label="Diskon (%)"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={2}
                      error={percentError(item)}
                      value={item.percent}
                      onChange={(event) => changeItem(item.id, { percent: event.target.value })}
                    />
                    <Button
                      variant="danger"
                      iconOnly
                      aria-label={`Hapus barang ${index + 1}`}
                      className="mt-6.5 self-start"
                      disabled={items.length === 1}
                      onClick={() => {
                        setProblem(null);
                        setItems(items.filter((other) => other.id !== item.id));
                        addButtonRef.current?.focus();
                      }}
                    >
                      <TrashIcon />
                    </Button>
                  </div>
                  {price && (
                    <p className="text-small text-muted">
                      {formatRupiah(price.unitPrice)} jadi{" "}
                      <span className="font-semibold text-foreground">
                        {formatRupiah(price.offerPrice)}
                      </span>
                      /buah
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <Button
            ref={addButtonRef}
            className="justify-self-start"
            leadingIcon={<PlusIcon />}
            disabled={items.length >= MAX_ITEMS}
            onClick={() =>
              setItems([
                ...items,
                { id: `new-${++addedCount.current}`, sku: "", percent: DEFAULT_PERCENT },
              ])
            }
          >
            Tambah barang
          </Button>
        </fieldset>
        <section aria-label="Pratinjau pesan" className="grid grid-cols-1 content-start gap-3">
          <h3 className="text-emphasis font-semibold">Pratinjau pesan</h3>
          {valid && shop ? (
            <MessagePreview
              text={promotionMessage(
                shop.name,
                draft.map((item) => ({
                  ...item,
                  itemName: products.find(({ sku }) => sku === item.sku)?.itemName ?? item.sku,
                })),
                validUntil,
              )}
            />
          ) : (
            <p className="rounded-2xl bg-background p-4 text-muted">
              Pesan muncul setelah toko, barang, dan diskonnya diisi dengan benar.
            </p>
          )}
        </section>
      </form>
    </Modal>
  );
}
