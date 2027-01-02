import { and, asc, eq, gt, inArray } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { AppError } from "@/db/errors";
import {
  customers,
  products,
  settings,
  stock,
  stockBatches,
  variants,
} from "@/db/schema";
import type { TenantContext } from "@/db/types";
import {
  countOldFreeStock,
  daysInStock,
  stockStatus,
  type Batch,
  type StockStatus,
} from "./batches";
import { fullItemName } from "./text";

export type Item = {
  variantId: string;
  productId: string;
  sku: string;
  itemName: string;
  productName: string;
  variantName: string;
  productType: string;
  attributes: Record<string, string>;
  active: boolean;
  unitPrice: number;
  onHand: number;
  locked: number;
  freeStock: number;
  // Bagian stok bebas yang sudah terlalu lama di gudang.
  oldFreeStock: number;
  daysInStock: number;
  status: StockStatus;
  batches: (Batch & { id: string })[];
};

export async function getSettings(ctx: TenantContext, db: Database = getDb()) {
  const [row] = await db
    .select()
    .from(settings)
    .where(and(eq(settings.workspaceId, ctx.workspaceId), eq(settings.companyId, ctx.companyId)));
  if (!row) throw new AppError("NOT_FOUND", "Penjual tidak ditemukan.");
  return row;
}

export async function getCustomer(
  ctx: TenantContext,
  customerId: string,
  db: Database = getDb(),
) {
  const [row] = await db
    .select()
    .from(customers)
    .where(
      and(
        eq(customers.id, customerId),
        eq(customers.workspaceId, ctx.workspaceId),
        eq(customers.companyId, ctx.companyId),
      ),
    );
  if (!row) throw new AppError("NOT_FOUND", "Toko tidak ditemukan.");
  return row;
}

// Barang milik penjual beserta stok, batch, dan harganya saat ini.
export async function listItems(
  ctx: TenantContext,
  skus?: string[],
  db: Database = getDb(),
): Promise<Item[]> {
  if (skus?.length === 0) return [];
  const { oldStockDays, lowStockLimit } = await getSettings(ctx, db);
  const rows = await db
    .select({ variant: variants, product: products, stock })
    .from(variants)
    .innerJoin(products, eq(products.id, variants.productId))
    .innerJoin(stock, eq(stock.variantId, variants.id))
    .where(
      and(
        eq(variants.workspaceId, ctx.workspaceId),
        eq(products.companyId, ctx.companyId),
        skus && inArray(variants.sku, skus),
      ),
    )
    .orderBy(asc(products.name), asc(variants.name));
  if (rows.length === 0) return [];

  const batchRows = await db
    .select()
    .from(stockBatches)
    .where(
      and(
        inArray(stockBatches.variantId, rows.map(({ variant }) => variant.id)),
        gt(stockBatches.quantityLeft, 0),
      ),
    )
    .orderBy(asc(stockBatches.arrivedAt));
  const batchesOf = Map.groupBy(batchRows, ({ variantId }) => variantId);

  return rows.map(({ variant, product, stock: { onHand, locked } }) => {
    const batches = (batchesOf.get(variant.id) ?? []).map(({ id, quantityLeft, arrivedAt }) => ({
      id,
      quantity: quantityLeft,
      arrivedAt,
    }));
    const freeStock = onHand - locked;
    const oldFreeStock = countOldFreeStock(batches, locked, oldStockDays);
    return {
      variantId: variant.id,
      productId: product.id,
      sku: variant.sku,
      itemName: fullItemName(product.name, variant.name),
      productName: product.name,
      variantName: variant.name,
      productType: product.type,
      attributes: variant.attributes,
      active: product.active,
      unitPrice: variant.unitPrice,
      onHand,
      locked,
      freeStock,
      oldFreeStock,
      daysInStock: daysInStock(batches),
      status: stockStatus(freeStock, oldFreeStock, lowStockLimit),
      batches,
    };
  });
}

// Seperti listItems, tetapi menolak SKU yang tidak ada atau sudah tidak dijual.
export async function getItems(ctx: TenantContext, skus: string[], db: Database = getDb()) {
  const items = new Map((await listItems(ctx, skus, db)).map((item) => [item.sku, item]));
  for (const sku of skus) {
    if (!items.get(sku)?.active) throw new AppError("NOT_FOUND", `Barang ${sku} tidak ditemukan.`);
  }
  return items;
}
