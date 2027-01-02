import type { ReactNode } from "react";
import { NewItemBox } from "@/components/ui/new-item-box";
import { TextField } from "@/components/ui/text-field";

const SKU_PATTERN = /^[a-z0-9-]{3,20}$/i;

// "takenSkus" catches a code that is already in use before the form is sent.
export function skuError(sku: string, takenSkus: readonly string[]) {
  const code = sku.trim().toUpperCase();
  if (!code) return undefined;
  if (!SKU_PATTERN.test(code)) return "Pakai 3 sampai 20 huruf, angka, atau tanda hubung.";
  if (takenSkus.includes(code)) return "Kode ini sudah dipakai barang lain.";
}

type NewProductFieldsProps = {
  sku: string;
  onSkuChange: (sku: string) => void;
  variant: string;
  onVariantChange: (variant: string) => void;
  takenSkus: readonly string[];
  children?: ReactNode;
};

export function NewProductFields({
  sku,
  onSkuChange,
  variant,
  onVariantChange,
  takenSkus,
  children,
}: NewProductFieldsProps) {
  return (
    <NewItemBox title="Produk baru">
      <div className="grid grid-cols-2 items-start gap-3">
        <TextField
          label="Kode SKU"
          placeholder="SPR-ANG-160"
          autoComplete="off"
          autoCapitalize="characters"
          maxLength={20}
          error={skuError(sku, takenSkus)}
          value={sku}
          onChange={(event) => onSkuChange(event.target.value.toUpperCase())}
        />
        <TextField
          label="Ukuran atau varian"
          placeholder="Queen"
          autoComplete="off"
          maxLength={60}
          value={variant}
          onChange={(event) => onVariantChange(event.target.value)}
        />
        {children}
      </div>
    </NewItemBox>
  );
}
