import { and, desc, eq, sql } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { AppError } from "@/db/errors";
import {
  companies,
  productChanges,
  products,
  stock,
  stockBatches,
  variants,
} from "@/db/schema";
import type { TenantContext } from "@/db/types";
import { takeOldest } from "@/pricing/batches";
import { getItems, getSettings } from "@/pricing/items";
import { fullItemName } from "@/pricing/text";
import { getSalesUser, lockStockRows } from "./shared";

// Yang dilihat sales di formulir. Perubahan ditolak jika datanya sudah berbeda.
export type SeenItem = { onHand: number; unitPrice: number };

export type NewProduct = {
  sku: string;
  productName: string;
  variantName: string;
  unitPrice: number;
  quantity: number;
  productType?: string;
  description?: string;
  attributes?: Record<string, string>;
};

const MAX_VALUE = 1_000_000_000;

function checkNumber(value: number, minimum: number, label: string) {
  if (!Number.isInteger(value) || value < minimum || value > MAX_VALUE) {
    throw new AppError("INVALID_INPUT", `${label} harus berupa bilangan bulat mulai dari ${minimum}.`);
  }
}

async function lockItem(
  ctx: TenantContext,
  sku: string,
  seen: SeenItem | undefined,
  tx: Database,
) {
  await lockStockRows(ctx, [sku], tx);
  const item = (await getItems(ctx, [sku], tx)).get(sku)!;
  if (seen && seen.unitPrice !== item.unitPrice) {
    throw new AppError("PRICE_CHANGED", "Harga barang ini baru saja diubah. Periksa kembali.");
  }
  if (seen && seen.onHand !== item.onHand) {
    throw new AppError("STOCK_CHANGED", "Stok barang ini baru saja berubah. Periksa kembali.");
  }
  return item;
}

async function setOnHand(variantId: string, onHand: number, tx: Database) {
  await tx.update(stock).set({ onHand }).where(eq(stock.variantId, variantId));
}

// Produk baru, atau varian baru dari produk yang sudah ada.
export async function createProduct(
  ctx: TenantContext,
  salesUserId: string,
  input: NewProduct,
  db: Database = getDb(),
) {
  const sku = input.sku.trim().toUpperCase();
  const productName = input.productName.trim();
  const variantName = input.variantName.trim();
  if (!sku || !productName || !variantName) {
    throw new AppError("INVALID_INPUT", "SKU, nama produk, dan varian wajib diisi.");
  }
  checkNumber(input.unitPrice, 1, "Harga");
  checkNumber(input.quantity, 1, "Jumlah");

  return db.transaction(async (tx) => {
    await getSalesUser(ctx, salesUserId, tx);
    // Menahan penambahan lain untuk penjual ini agar nama dan SKU tidak dobel.
    await tx.select().from(companies).where(eq(companies.id, ctx.companyId)).for("update");
    const [sameSku] = await tx
      .select({ id: variants.id })
      .from(variants)
      .where(and(eq(variants.workspaceId, ctx.workspaceId), sql`upper(${variants.sku}) = ${sku}`));
    if (sameSku) throw new AppError("INVALID_INPUT", `SKU ${sku} sudah dipakai.`);

    const [existing] = await tx
      .select()
      .from(products)
      .where(
        and(
          eq(products.companyId, ctx.companyId),
          sql`lower(${products.name}) = ${productName.toLowerCase()}`,
        ),
      );
    if (existing) {
      const [sameVariant] = await tx
        .select({ id: variants.id })
        .from(variants)
        .where(
          and(
            eq(variants.productId, existing.id),
            sql`lower(${variants.name}) = ${variantName.toLowerCase()}`,
          ),
        );
      if (sameVariant) {
        throw new AppError("INVALID_INPUT", `${fullItemName(existing.name, variantName)} sudah ada di Stok.`);
      }
    }
    const product =
      existing ??
      (
        await tx
          .insert(products)
          .values({
            workspaceId: ctx.workspaceId,
            companyId: ctx.companyId,
            name: productName,
            type: input.productType?.trim() ?? "",
            description: input.description?.trim() ?? "",
          })
          .returning()
      )[0];

    // Formulir hanya memiliki satu kolom varian. Jika penjual memakai satu atribut wajib,
    // varian itulah nilainya.
    const { requiredAttributes } = await getSettings(ctx, tx);
    const attributes =
      input.attributes ??
      (requiredAttributes.length === 1 ? { [requiredAttributes[0]]: variantName } : {});
    const missing = requiredAttributes.filter((name) => !attributes[name]?.trim());
    if (missing.length > 0) {
      throw new AppError("INVALID_INPUT", `Atribut wajib belum diisi: ${missing.join(", ")}.`);
    }

    const { workspaceId } = ctx;
    const [{ id: variantId }] = await tx
      .insert(variants)
      .values({
        workspaceId,
        productId: product.id,
        sku,
        name: variantName,
        attributes,
        unitPrice: input.unitPrice,
      })
      .returning({ id: variants.id });
    await tx.insert(stock).values({ workspaceId, variantId, onHand: input.quantity });
    await tx
      .insert(stockBatches)
      .values({ workspaceId, variantId, quantityLeft: input.quantity, arrivedAt: new Date() });
    await tx.insert(productChanges).values({
      workspaceId,
      variantId,
      type: "CREATE",
      newQuantity: input.quantity,
      newPrice: input.unitPrice,
      changedBy: salesUserId,
    });
    return (await getItems(ctx, [sku], tx)).get(sku)!;
  });
}

// "Tambah produk" untuk barang yang sudah ada selalu membuat batch hari ini (S07 aturan 5).
export async function addStock(
  ctx: TenantContext,
  salesUserId: string,
  input: { sku: string; quantity: number; unitPrice: number; seen?: SeenItem },
  db: Database = getDb(),
) {
  checkNumber(input.quantity, 1, "Jumlah");
  checkNumber(input.unitPrice, 1, "Harga");
  return db.transaction(async (tx) => {
    await getSalesUser(ctx, salesUserId, tx);
    const item = await lockItem(ctx, input.sku, input.seen, tx);
    const onHand = item.onHand + input.quantity;
    await tx.insert(stockBatches).values({
      workspaceId: ctx.workspaceId,
      variantId: item.variantId,
      quantityLeft: input.quantity,
      arrivedAt: new Date(),
    });
    await setOnHand(item.variantId, onHand, tx);
    await saveChange(ctx, salesUserId, "ADD", item, onHand, input.unitPrice, tx);
    return (await getItems(ctx, [input.sku], tx)).get(input.sku)!;
  });
}

// "Ubah produk": mengurangi dari batch tertua, menambah ke batch terbaru (S07 aturan 7).
export async function editProduct(
  ctx: TenantContext,
  salesUserId: string,
  input: { sku: string; onHand: number; unitPrice: number; seen?: SeenItem },
  db: Database = getDb(),
) {
  checkNumber(input.onHand, 0, "Jumlah");
  checkNumber(input.unitPrice, 1, "Harga");
  return db.transaction(async (tx) => {
    await getSalesUser(ctx, salesUserId, tx);
    const item = await lockItem(ctx, input.sku, input.seen, tx);
    if (input.onHand < item.locked) {
      throw new AppError(
        "INVALID_INPUT",
        `Jumlah tidak boleh di bawah ${item.locked}, karena sudah terkunci untuk pesanan.`,
      );
    }
    const difference = input.onHand - item.onHand;
    if (difference < 0) {
      for (const { batch, quantity } of takeOldest(item.batches, -difference)) {
        await tx
          .update(stockBatches)
          .set({ quantityLeft: batch.quantity - quantity })
          .where(eq(stockBatches.id, batch.id));
      }
    } else if (difference > 0) {
      const newest = item.batches.at(-1);
      if (newest) {
        await tx
          .update(stockBatches)
          .set({ quantityLeft: newest.quantity + difference })
          .where(eq(stockBatches.id, newest.id));
      } else {
        await tx.insert(stockBatches).values({
          workspaceId: ctx.workspaceId,
          variantId: item.variantId,
          quantityLeft: difference,
          arrivedAt: new Date(),
        });
      }
    }
    await setOnHand(item.variantId, input.onHand, tx);
    await saveChange(ctx, salesUserId, "EDIT", item, input.onHand, input.unitPrice, tx);
    return (await getItems(ctx, [input.sku], tx)).get(input.sku)!;
  });
}

async function saveChange(
  ctx: TenantContext,
  changedBy: string,
  type: "ADD" | "EDIT",
  item: { variantId: string; onHand: number; unitPrice: number },
  newQuantity: number,
  newPrice: number,
  tx: Database,
) {
  await tx.update(variants).set({ unitPrice: newPrice }).where(eq(variants.id, item.variantId));
  if (newQuantity === item.onHand && newPrice === item.unitPrice) return;
  await tx.insert(productChanges).values({
    workspaceId: ctx.workspaceId,
    variantId: item.variantId,
    type,
    oldQuantity: item.onHand,
    newQuantity,
    oldPrice: item.unitPrice,
    newPrice,
    changedBy,
  });
}

export async function listProductChanges(ctx: TenantContext, sku: string, db: Database = getDb()) {
  const item = (await getItems(ctx, [sku], db)).get(sku)!;
  return db
    .select()
    .from(productChanges)
    .where(eq(productChanges.variantId, item.variantId))
    .orderBy(desc(productChanges.createdAt));
}
