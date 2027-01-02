import { and, eq, inArray, sql } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { AppError } from "@/db/errors";
import {
  orderLines,
  orders,
  promotions,
  stock,
  stockBatches,
  workspaces,
} from "@/db/schema";
import type { Quote, TenantContext } from "@/db/types";
import { takeOldest } from "@/pricing/batches";
import { getItems } from "@/pricing/items";
import {
  assertPreparing,
  getOrderWithLines,
  quoteOrderChange,
  type OrderChangeLine,
  type OrderWithLines,
} from "@/pricing/order-change";
import {
  addLocked,
  getSalesUser,
  lockStockRows,
  logDecision,
  requireReason,
} from "./shared";

export type OrderChange =
  | { action: "UPDATE"; lines: OrderChangeLine[]; expectedTotal?: number }
  | { action: "CANCEL"; reason: string };

type NewOrder = {
  requestId: string;
  customerId: string;
  salesUserId: string;
  quote: Quote;
  note?: string;
};

function toOrderAmounts(quote: Quote) {
  return {
    subtotal: quote.subtotal,
    discountPercent: quote.customerDiscountPercent,
    discount: quote.customerDiscountAmount,
    total: quote.total,
  };
}

async function insertLines(ctx: TenantContext, orderId: string, quote: Quote, tx: Database) {
  const items = await getItems(ctx, quote.lines.map(({ sku }) => sku), tx);
  const rows = quote.lines.map((line) => ({
    workspaceId: ctx.workspaceId,
    orderId,
    variantId: items.get(line.sku)!.variantId,
    quantity: line.proposedQty,
    unitPrice: line.unitPrice,
    offerPercent: line.offerPercent,
    offerDiscount: line.offerDiscount,
    lineTotal: line.lineTotal,
  }));
  await tx.insert(orderLines).values(rows);
  return rows;
}

// Setiap penawaran hanya dapat dipakai satu kali (F03 aturan 5).
async function markOffersUsed(orderId: string, quote: Quote, tx: Database) {
  const ids = [...new Set(quote.lines.flatMap(({ promotionId }) => promotionId ?? []))];
  if (ids.length === 0) return;
  const used = await tx
    .update(promotions)
    .set({ status: "USED", orderId })
    .where(and(inArray(promotions.id, ids), inArray(promotions.status, ["SENT", "ACCEPTED"])))
    .returning({ id: promotions.id });
  if (used.length !== ids.length) {
    throw new AppError("PRICE_CHANGED", "Penawaran sudah dipakai. Periksa kembali kartu ini.");
  }
}

// Dipanggil setelah stok dikunci dan diperiksa oleh approveCard.
export async function createSalesOrder(ctx: TenantContext, newOrder: NewOrder, tx: Database) {
  const { requestId, customerId, salesUserId, quote, note } = newOrder;
  const [{ next }] = await tx
    .update(workspaces)
    .set({ nextOrderNumber: sql`${workspaces.nextOrderNumber} + 1` })
    .where(eq(workspaces.id, ctx.workspaceId))
    .returning({ next: workspaces.nextOrderNumber });
  const orderNumber = `SO-${String(next - 1).padStart(4, "0")}`;
  const [{ id }] = await tx
    .insert(orders)
    .values({
      workspaceId: ctx.workspaceId,
      orderNumber,
      requestId,
      customerId,
      ...toOrderAmounts(quote),
      note: note?.trim() || null,
      approvedBy: salesUserId,
    })
    .returning({ id: orders.id });
  const lines = await insertLines(ctx, id, quote, tx);
  for (const { variantId, quantity } of lines) await addLocked(variantId, quantity, tx);
  await markOffersUsed(id, quote, tx);
  return { orderId: id, orderNumber };
}

export function findShortLine(quote: Quote) {
  return quote.lines.find(
    ({ proposedQty, editedQty, requestedQty }) => proposedQty < (editedQty ?? requestedQty),
  );
}

// Tanpa menyimpan, untuk formulir "Ubah pesanan".
export async function previewOrderChange(
  ctx: TenantContext,
  orderId: string,
  lines: OrderChangeLine[],
  db: Database = getDb(),
) {
  const order = await getOrderWithLines(ctx, orderId, db);
  assertPreparing(order);
  return quoteOrderChange(ctx, order, lines, db);
}

async function applyUpdate(
  ctx: TenantContext,
  order: OrderWithLines,
  change: Extract<OrderChange, { action: "UPDATE" }>,
  tx: Database,
) {
  const skus = [...new Set([...order.lines, ...change.lines].map(({ sku }) => sku))];
  await lockStockRows(ctx, skus, tx);
  const quote = await quoteOrderChange(ctx, order, change.lines, tx);
  const short = findShortLine(quote);
  if (short) {
    throw new AppError(
      "STOCK_CHANGED",
      `Stok ${short.itemName} tersisa ${short.freeStock}, perlu ${short.requestedQty}.`,
    );
  }
  if (change.expectedTotal !== undefined && change.expectedTotal !== quote.total) {
    throw new AppError("PRICE_CHANGED", "Harga berubah. Periksa kembali perubahan ini.");
  }
  await tx.delete(orderLines).where(eq(orderLines.orderId, order.id));
  const lines = await insertLines(ctx, order.id, quote, tx);
  const difference = new Map(order.lines.map((line) => [line.variantId, -line.quantity]));
  for (const { variantId, quantity } of lines) {
    difference.set(variantId, (difference.get(variantId) ?? 0) + quantity);
  }
  for (const [variantId, quantity] of difference) await addLocked(variantId, quantity, tx);
  await tx.update(orders).set(toOrderAmounts(quote)).where(eq(orders.id, order.id));
  await markOffersUsed(order.id, quote, tx);
}

// Mengubah atau membatalkan pesanan selama masih disiapkan (F04 aturan 12).
export async function changeSalesOrder(
  ctx: TenantContext,
  orderId: string,
  salesUserId: string,
  change: OrderChange,
  db: Database = getDb(),
) {
  return db.transaction(async (tx) => {
    const sales = await getSalesUser(ctx, salesUserId, tx);
    const order = await getOrderWithLines(ctx, orderId, tx, true);
    assertPreparing(order);
    if (change.action === "UPDATE") {
      await applyUpdate(ctx, order, change, tx);
    } else {
      const cancelReason = requireReason(change.reason);
      await lockStockRows(ctx, order.lines.map(({ sku }) => sku), tx);
      for (const line of order.lines) await addLocked(line.variantId, -line.quantity, tx);
      await tx
        .update(orders)
        .set({ deliveryStatus: "CANCELLED", cancelReason })
        .where(eq(orders.id, orderId));
    }
    if (order.requestId) {
      const verb = change.action === "UPDATE" ? "diubah" : "dibatalkan";
      await logDecision(ctx, { requestId: order.requestId }, sales.name, `Pesanan ${order.orderNumber} ${verb}.`, tx);
    }
    return getOrderWithLines(ctx, orderId, tx);
  });
}

// Mengurangi stok terkunci dan stok di gudang, mulai dari batch tertua (F04 aturan 11).
async function takeFromWarehouse(ctx: TenantContext, order: OrderWithLines, tx: Database) {
  const skus = order.lines.map(({ sku }) => sku);
  await lockStockRows(ctx, skus, tx);
  const items = await getItems(ctx, skus, tx);
  for (const line of order.lines) {
    const taken = takeOldest(items.get(line.sku)!.batches, line.quantity);
    for (const { batch, quantity } of taken) {
      await tx
        .update(stockBatches)
        .set({ quantityLeft: batch.quantity - quantity })
        .where(eq(stockBatches.id, batch.id));
    }
    await tx
      .update(stock)
      .set({
        onHand: sql`${stock.onHand} - ${line.quantity}`,
        locked: sql`${stock.locked} - ${line.quantity}`,
      })
      .where(eq(stock.variantId, line.variantId));
    await tx
      .update(orderLines)
      .set({
        shippedBatches: taken.map(({ batch, quantity }) => ({
          arrivedAt: batch.arrivedAt.toISOString(),
          quantity,
        })),
      })
      .where(eq(orderLines.id, line.id));
  }
}

// Barang kembali dengan tanggal masuk aslinya, lalu terkunci lagi untuk pesanan ini.
async function returnToWarehouse(ctx: TenantContext, order: OrderWithLines, tx: Database) {
  await lockStockRows(ctx, order.lines.map(({ sku }) => sku), tx);
  for (const line of order.lines) {
    await tx.insert(stockBatches).values(
      (line.shippedBatches ?? []).map(({ arrivedAt, quantity }) => ({
        workspaceId: ctx.workspaceId,
        variantId: line.variantId,
        quantityLeft: quantity,
        arrivedAt: new Date(arrivedAt),
      })),
    );
    await tx
      .update(stock)
      .set({
        onHand: sql`${stock.onHand} + ${line.quantity}`,
        locked: sql`${stock.locked} + ${line.quantity}`,
      })
      .where(eq(stock.variantId, line.variantId));
    await tx.update(orderLines).set({ shippedBatches: null }).where(eq(orderLines.id, line.id));
  }
}

// Disiapkan -> Dikirim -> Diterima. Dikirim dapat dikembalikan jika sales salah menekan.
export async function setDeliveryStatus(
  ctx: TenantContext,
  orderId: string,
  salesUserId: string,
  status: "PREPARING" | "SHIPPED" | "RECEIVED",
  db: Database = getDb(),
) {
  return db.transaction(async (tx) => {
    await getSalesUser(ctx, salesUserId, tx);
    const order = await getOrderWithLines(ctx, orderId, tx, true);
    const step = `${order.deliveryStatus}>${status}`;
    const now = new Date();
    if (step === "PREPARING>SHIPPED") {
      await takeFromWarehouse(ctx, order, tx);
      await tx.update(orders).set({ deliveryStatus: status, shippedAt: now }).where(eq(orders.id, orderId));
    } else if (step === "SHIPPED>PREPARING") {
      await returnToWarehouse(ctx, order, tx);
      await tx.update(orders).set({ deliveryStatus: status, shippedAt: null }).where(eq(orders.id, orderId));
    } else if (step === "SHIPPED>RECEIVED") {
      await tx.update(orders).set({ deliveryStatus: status, receivedAt: now }).where(eq(orders.id, orderId));
    } else {
      throw new AppError("INVALID_INPUT", `Status pesanan ${order.orderNumber} tidak dapat diubah ke pilihan ini.`);
    }
    return getOrderWithLines(ctx, orderId, tx);
  });
}
