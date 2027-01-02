"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { priceItems } from "@/app/(sales)/promosi/actions";
import { CloseIcon, PlusIcon } from "@/components/icons";
import { MessagePreview } from "@/components/promotions/message-preview";
import { NewProductFields, skuError } from "@/components/stock/new-product-fields";
import { MAX_QUANTITY, priceError, toWholeNumber } from "@/components/stock/stock-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { DetailList } from "@/components/ui/detail-list";
import { Modal } from "@/components/ui/modal";
import { NewItemBox } from "@/components/ui/new-item-box";
import { PhoneField } from "@/components/ui/phone-field";
import { TextField } from "@/components/ui/text-field";
import { formatRupiah } from "@/lib/format";
import { isMobilePhone, normalizePhone } from "@/lib/phone";
import { promotionMessage } from "@/lib/promotion-message";
import type {
  NewPromotion,
  NewPromotionProblem,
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
// "sku" is null while the typed text does not match a product.
type ItemDraft = { id: string; text: string; sku: string | null; percent: string };

const PROBLEMS: Record<NewPromotionProblem | "FAILED", string> = {
  CHANGED: "Stok atau promosi toko ini berubah. Periksa kembali barangnya.",
  SHOP_TAKEN: "Toko ini sudah ada. Pilih dari daftar.",
  PHONE_TAKEN: "Nomor HP ini sudah dipakai toko lain.",
  SKU_TAKEN: "Kode SKU ini sudah dipakai barang lain.",
  NAME_TAKEN: "Produk dengan nama dan varian ini sudah ada. Pilih dari daftar.",
  FAILED: "Belum tersimpan. Periksa koneksi, lalu coba lagi.",
};

const EMPTY_PRODUCT = { sku: "", variant: "", price: "", quantity: "" };

type PromotionFormProps = {
  title: string;
  submitLabel: string;
  shops: PromotionShop[];
  products: PromotionProduct[];
  // Set when an existing promotion is changed: its shop cannot change.
  promotion?: { id: string; customerId: string };
  aside?: ReactNode;
  details?: ComponentProps<typeof DetailList>["items"];
  initialItems: PromotionDraftItem[];
  validUntil: string;
  // Returns what must be fixed, or null when it is saved.
  onSubmit: (promotion: NewPromotion) => Promise<NewPromotionProblem | null>;
  onBack: () => void;
  onClose: () => void;
};

export function PromotionForm({
  title,
  submitLabel,
  shops,
  products,
  promotion,
  aside,
  details,
  initialItems,
  validUntil,
  onSubmit,
  onBack,
  onClose,
}: PromotionFormProps) {
  const [customerId, setCustomerId] = useState<string | null>(promotion?.customerId ?? null);
  const [shopText, setShopText] = useState("");
  const [phone, setPhone] = useState("");
  // Used while the typed product does not exist yet.
  const [product, setProduct] = useState(EMPTY_PRODUCT);
  const [items, setItems] = useState<ItemDraft[]>(() =>
    initialItems.length
      ? initialItems.map(({ sku, discountPercent }, index) => ({
          id: String(index),
          text: products.find((product) => product.sku === sku)?.itemName ?? "",
          sku,
          percent: String(discountPercent),
        }))
      : [{ id: "0", text: "", sku: null, percent: DEFAULT_PERCENT }],
  );
  const [prices, setPrices] = useState<PromotionItem[]>([]);
  const [problem, setProblem] = useState<keyof typeof PROBLEMS | null>(null);
  const [saving, startSaving] = useTransition();
  const addedCount = useRef(0);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const formId = useId();

  const shop = shops.find(({ id }) => id === customerId);
  const taken = (shop?.openItems ?? [])
    .filter(({ promotionId }) => promotionId !== promotion?.id)
    .map(({ sku }) => sku);

  function unavailableReason({ sku, freeStock }: PromotionProduct) {
    if (freeStock < 1) return "stok habis";
    if (taken.includes(sku)) return "sudah ada di promosi lain";
  }

  function itemError({ id, sku }: ItemDraft) {
    if (sku && items.find((other) => other.sku === sku)?.id !== id) {
      return "Barang ini sudah dipilih. Pilih barang lain.";
    }
    const product = products.find((other) => other.sku === sku);
    const reason = product && unavailableReason(product);
    return reason && `Barang ini ${reason}. Pilih barang lain.`;
  }

  function percentError({ percent }: ItemDraft) {
    const valid = /^\d{1,2}$/.test(percent.trim()) && Number(percent) <= MAX_PERCENT;
    return valid ? undefined : `Isi 0 sampai ${MAX_PERCENT}.`;
  }

  const [firstItem] = items;
  const isNewShop = !promotion && shopText.trim() !== "" && !customerId;
  const isNewProduct = !promotion && firstItem.text.trim() !== "" && !firstItem.sku;
  const takenSkus = products.map(({ sku }) => sku);
  const phoneNumber = normalizePhone(phone);
  const price = toWholeNumber(product.price);
  const quantity = toWholeNumber(product.quantity);
  const quantityProblem =
    product.quantity.trim() && !(quantity >= 1 && quantity <= MAX_QUANTITY)
      ? "Isi jumlah minimal 1."
      : undefined;
  const validProduct =
    product.sku.trim() !== "" &&
    !skuError(product.sku, takenSkus) &&
    product.variant.trim() !== "" &&
    price >= 1 &&
    !priceError(product.price) &&
    quantity >= 1 &&
    !quantityProblem;

  const validShop = isNewShop ? isMobilePhone(phoneNumber) : shop?.acceptsPromotions === true;
  const valid =
    validShop &&
    items.every(
      (item) =>
        !percentError(item) &&
        (item === firstItem && isNewProduct ? validProduct : item.sku && !itemError(item)),
    );
  const draft = items.flatMap((item) =>
    item.sku && !percentError(item) && !itemError(item)
      ? [{ sku: item.sku, discountPercent: Number(item.percent) }]
      : [],
  );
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

  function changeProduct(values: Partial<typeof EMPTY_PRODUCT>) {
    setProblem(null);
    setProduct({ ...product, ...values });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    const newSku = product.sku.trim().toUpperCase();
    const input: NewPromotion = {
      shop: customerId ? { id: customerId } : { name: shopText, phone },
      product: isNewProduct
        ? {
            sku: newSku,
            productName: firstItem.text,
            variant: product.variant,
            price,
            quantity,
          }
        : undefined,
      items: items.map(({ sku, percent }) => ({
        sku: sku ?? newSku,
        discountPercent: Number(percent),
      })),
    };
    setProblem(null);
    startSaving(async () => {
      try {
        setProblem(await onSubmit(input));
      } catch {
        setProblem("FAILED");
      }
    });
  }

  function itemFields(item: ItemDraft, label: string, autoFocus: boolean, newLabel?: string) {
    return (
      <Combobox
        label={label}
        placeholder="Ketik atau pilih produk"
        emptyText="Barang ini belum ada di Stok"
        newLabel={newLabel}
        autoFocus={autoFocus}
        error={itemError(item)}
        options={products.map((product) => ({
          value: product.sku,
          label: product.itemName,
          detail:
            unavailableReason(product) ??
            `${product.freeStock} buah, ${product.daysInWarehouse} hari`,
        }))}
        value={{ text: item.text, value: item.sku }}
        onValueChange={({ text, value }) => changeItem(item.id, { text, sku: value })}
      />
    );
  }

  function percentField(item: ItemDraft, label: string, className?: string) {
    return (
      <TextField
        label={label}
        className={className}
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        error={percentError(item)}
        value={item.percent}
        onChange={(event) => changeItem(item.id, { percent: event.target.value })}
      />
    );
  }

  const cards = promotion ? items : items.slice(1);

  const fields = (
    <fieldset disabled={saving} className="grid min-w-0 grid-cols-1 content-start gap-5">
      {problem && <Alert tone="danger">{PROBLEMS[problem]}</Alert>}
      {!promotion && (
        <>
          <Combobox
            label="Nama toko"
            placeholder="Ketik atau pilih toko"
            newLabel="Toko baru"
            autoFocus
            error={shop && !shop.acceptsPromotions ? "Toko ini tidak menerima promosi." : undefined}
            options={shops.map(({ id, name, acceptsPromotions }) => ({
              value: id,
              label: name,
              detail: acceptsPromotions ? undefined : "tidak menerima promosi",
            }))}
            value={{ text: shopText, value: customerId }}
            onValueChange={({ text, value }) => {
              setProblem(null);
              setShopText(text);
              setCustomerId(value);
            }}
          />
          {isNewShop && (
            <NewItemBox title="Toko baru">
              <PhoneField
                placeholder="0812 0000 0099"
                value={phone}
                onValueChange={(value) => {
                  setProblem(null);
                  setPhone(value);
                }}
              />
            </NewItemBox>
          )}
          {itemFields(firstItem, "Nama produk", false, "Produk baru")}
          {isNewProduct && (
            <NewProductFields
              sku={product.sku}
              onSkuChange={(sku) => changeProduct({ sku })}
              variant={product.variant}
              onVariantChange={(variant) => changeProduct({ variant })}
              takenSkus={takenSkus}
            >
              <TextField
                label="Harga satuan (Rp)"
                inputMode="numeric"
                autoComplete="off"
                maxLength={12}
                error={priceError(product.price)}
                value={product.price}
                onChange={(event) => changeProduct({ price: event.target.value })}
              />
              <TextField
                label="Stok di gudang"
                inputMode="numeric"
                autoComplete="off"
                maxLength={9}
                error={quantityProblem}
                value={product.quantity}
                onChange={(event) => changeProduct({ quantity: event.target.value })}
              />
            </NewProductFields>
          )}
          {percentField(firstItem, `Diskon, 0 sampai ${MAX_PERCENT} persen`, "max-w-55")}
        </>
      )}
      <div className="grid grid-cols-1 gap-3">
        {cards.length > 0 && (
          <ul className="grid grid-cols-1 gap-3">
            {cards.map((item) => {
              const label = `Barang ${items.indexOf(item) + 1}`;
              const product = products.find(({ sku }) => sku === item.sku);
              const price = prices.find(
                ({ sku, discountPercent }) =>
                  sku === item.sku && String(discountPercent) === item.percent.trim(),
              );
              return (
                <li
                  key={item.id}
                  className="grid grid-cols-[minmax(0,1fr)_2.75rem] gap-2 rounded-2xl bg-background p-3 *:first:col-span-2 md:grid-cols-[minmax(0,1fr)_5.25rem_2.25rem] md:*:first:col-span-1"
                >
                  {itemFields(item, label, item.id.startsWith("new-"))}
                  {percentField(item, "Diskon (%)")}
                  {items.length > 1 && (
                    <Button
                      iconOnly
                      aria-label={`Hapus ${label}`}
                      className="mt-6 self-start lg:size-9"
                      onClick={() => {
                        setProblem(null);
                        setItems(items.filter((other) => other.id !== item.id));
                        addButtonRef.current?.focus();
                      }}
                    >
                      <CloseIcon />
                    </Button>
                  )}
                  {price && product && (
                    <p className="col-span-full flex flex-wrap justify-between gap-x-3 gap-y-1 text-small text-foreground-soft">
                      <span>
                        {formatRupiah(price.unitPrice)} jadi{" "}
                        <span className="font-semibold text-foreground">
                          {formatRupiah(price.offerPrice)}
                        </span>
                      </span>
                      <span>
                        {price.onHand} buah di gudang, {product.daysInWarehouse} hari
                      </span>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <Button
          ref={addButtonRef}
          className="justify-self-start"
          leadingIcon={<PlusIcon />}
          disabled={items.length >= MAX_ITEMS}
          onClick={() =>
            setItems([
              ...items,
              {
                id: `new-${++addedCount.current}`,
                text: "",
                sku: null,
                percent: DEFAULT_PERCENT,
              },
            ])
          }
        >
          Tambah barang
        </Button>
      </div>
      {details && <DetailList items={details} />}
    </fieldset>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      description={promotion && shop?.name}
      aside={aside}
      size={promotion ? "lg" : "md"}
      bodyClassName="min-h-98"
      footer={
        <>
          <Button disabled={saving} onClick={onBack}>
            Batal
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
        className={`grid grid-cols-1 gap-6 ${promotion ? "md:grid-cols-2" : ""}`}
      >
        {fields}
        {promotion && (
          <section
            aria-label="Pratinjau pesan"
            className="grid grid-cols-1 content-start gap-4 max-md:order-first"
          >
            <h3 className="text-small font-semibold text-muted">Pratinjau pesan</h3>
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
                Pesan muncul setelah barang dan diskonnya diisi dengan benar.
              </p>
            )}
          </section>
        )}
      </form>
    </Modal>
  );
}
