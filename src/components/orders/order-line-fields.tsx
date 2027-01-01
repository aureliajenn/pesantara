import type { ReactNode } from "react";
import { TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import type { ItemOption } from "@/lib/types";

// The amount stays as text so the field can be empty while typing.
export type OrderLineDraft = { id: string; sku: string; quantity: string };

export function toNumber(text: string) {
  return /^\d{1,6}$/.test(text.trim()) ? Number(text) : NaN;
}

export function quantityError({ sku, quantity }: OrderLineDraft, itemOptions: ItemOption[]) {
  const freeStock = itemOptions.find((option) => option.sku === sku)?.freeStock ?? 0;
  if (freeStock < 1) return "Stok habis. Ganti atau hapus barang ini.";
  const value = toNumber(quantity);
  if (!(value >= 1)) return "Isi jumlah minimal 1.";
  if (value > freeStock) return `Stok tersedia ${freeStock} buah.`;
}

type OrderLineFieldsProps = {
  line: OrderLineDraft;
  position: number;
  itemOptions: ItemOption[];
  usedSkus: string[];
  autoFocus: boolean;
  onChange: (values: Partial<OrderLineDraft>) => void;
  onRemove: () => void;
  children?: ReactNode;
};

export function OrderLineFields({
  line,
  position,
  itemOptions,
  usedSkus,
  autoFocus,
  onChange,
  onRemove,
  children,
}: OrderLineFieldsProps) {
  return (
    <li className="grid grid-cols-1 gap-3 border-t border-border pt-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 md:grid-cols-[minmax(0,1fr)_6.5rem_auto]">
        <SelectField
          label="Barang dan ukuran"
          className="col-span-2 md:col-span-1"
          autoFocus={autoFocus}
          options={itemOptions.map((option) => ({
            value: option.sku,
            label: option.freeStock > 0 ? option.itemName : `${option.itemName} (habis)`,
            disabled:
              option.sku !== line.sku && (option.freeStock < 1 || usedSkus.includes(option.sku)),
          }))}
          value={line.sku}
          onChange={(event) => onChange({ sku: event.target.value })}
        />
        <TextField
          label="Jumlah"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          error={quantityError(line, itemOptions)}
          value={line.quantity}
          onChange={(event) => onChange({ quantity: event.target.value })}
        />
        <Button
          variant="danger"
          iconOnly
          aria-label={`Hapus barang ${position}`}
          className="mt-6.5 self-start"
          onClick={onRemove}
        >
          <TrashIcon />
        </Button>
      </div>
      {children}
    </li>
  );
}
