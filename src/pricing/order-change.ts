import { and, eq } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { AppError } from "@/db/errors";
import { customers, orderLines, orders, variants } from "@/db/schema";
import type { Quote, TenantContext } from "@/db/types";
import { getItems } from "./items";
import { getActiveOffers } from "./offers";
import { buildQuote } from "./quote";

export type OrderChangeLine = { sku: string; quantity: number };

export async function getOrderWithLines(
  ctx: TenantContext,
  orderId: string,
  db: Database = getDb(),
  lock = false,
) {
  const query = db
    .select({ order: orders, customerName: customers.name })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(
      and(
        eq(orders.id, orderId),
        eq(orders.workspaceId, ctx.workspaceId),
        eq(customers.companyId, ctx.companyId),
      ),
    );
  const [row] = await (lock ? query.for("update", { of: orders }) : query);
  if (!row) throw new AppError("NOT_FOUND", "Pesanan tidak ditemukan.");
  const lines = await db
    .select({ line: orderLines, sku: variants.sku })
    .from(orderLines)
    .innerJoin(variants, eq(variants.id, orderLines.variantId))
    .where(eq(orderLines.orderId, orderId))
    .orderBy(variants.sku);
  return {
    ...row.order,
    customerName: row.customerName,
    lines: lines.map(({ line, sku }) => ({ ...line, sku })),
  };
}

export type OrderWithLines = Awaited<ReturnType<typeof getOrderWithLines>>;

export function assertPreparing({ deliveryStatus, orderNumber }: OrderWithLines) {
  if (deliveryStatus !== "PREPARING") {
    throw new AppError(
      "INVALID_INPUT",
      `Pesanan ${orderNumber} tidak dapat diubah karena sudah tidak disiapkan.`,
    );
  }
}

// Barang yang sudah disetujui tetap memakai harga dan diskon lamanya (F02 aturan 5).
// Stok yang dikunci pesanan ini dihitung sebagai stok bebas.
export async function quoteOrderChange(
  ctx: TenantContext,
  order: OrderWithLines,
  lines: OrderChangeLine[],
  db: Database = getDb(),
): Promise<Quote> {
  if (lines.length === 0) {
    throw new AppError("INVALID_INPUT", "Pesanan harus berisi barang. Batalkan jika tidak jadi.");
  }
  const before = new Map(order.lines.map((line) => [line.sku, line]));
  const items = await getItems(ctx, [...new Set(lines.map(({ sku }) => sku))], db);
  const ownItems = new Map(
    [...items].map(([sku, item]) => {
      const line = before.get(sku);
      if (!line) return [sku, item] as const;
      const freeStock = item.freeStock + line.quantity;
      return [sku, { ...item, freeStock, unitPrice: line.unitPrice }] as const;
    }),
  );
  const newOffers = (await getActiveOffers(ctx, order.customerId, db)).filter(
    ({ sku }) => !before.has(sku),
  );
  const quote = buildQuote({
    lines: lines.map(({ sku, quantity }) => ({
      sourceText: "",
      sku,
      requestedQty: quantity,
      proposedQty: quantity,
      editedQty: quantity,
    })),
    items: ownItems,
    customerDiscountPercent: order.discountPercent,
    offers: [
      ...newOffers,
      ...order.lines.map(({ sku, offerPercent }) => ({
        sku,
        discountPercent: offerPercent,
        promotionId: undefined,
      })),
    ],
  });
  return quote;
}
