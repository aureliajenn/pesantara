import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import {
  customers,
  orderLines,
  orders,
  products,
  requests,
  salesUsers,
  variants,
} from "@/db/schema";
import type { TenantContext } from "@/db/types";
import { fullItemName } from "./text";

export type OrderFilter = { customerId?: string; search?: string };

// Daftar pesanan untuk menu Pesanan (S04), terbaru lebih dahulu.
export async function listOrders(
  ctx: TenantContext,
  { customerId, search = "" }: OrderFilter = {},
  db: Database = getDb(),
) {
  const rows = await db
    .select({
      order: orders,
      customerName: customers.name,
      channel: requests.channel,
      approvedByName: salesUsers.name,
    })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .innerJoin(salesUsers, eq(salesUsers.id, orders.approvedBy))
    .leftJoin(requests, eq(requests.id, orders.requestId))
    .where(
      and(
        eq(orders.workspaceId, ctx.workspaceId),
        eq(customers.companyId, ctx.companyId),
        customerId ? eq(orders.customerId, customerId) : undefined,
      ),
    )
    .orderBy(desc(orders.createdAt), desc(orders.orderNumber));
  if (rows.length === 0) return [];
  const lines = await db
    .select({
      line: orderLines,
      sku: variants.sku,
      productName: products.name,
      variantName: variants.name,
    })
    .from(orderLines)
    .innerJoin(variants, eq(variants.id, orderLines.variantId))
    .innerJoin(products, eq(products.id, variants.productId))
    .where(inArray(orderLines.orderId, rows.map(({ order }) => order.id)))
    .orderBy(asc(products.name), asc(variants.name));
  const linesOf = Map.groupBy(lines, ({ line }) => line.orderId);

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return rows
    .map(({ order, customerName, channel, approvedByName }) => ({
      ...order,
      customerName,
      approvedByName,
      channel: channel ?? ("WEB" as const),
      lines: (linesOf.get(order.id) ?? []).map(({ line, sku, productName, variantName }) => ({
        sku,
        itemName: fullItemName(productName, variantName),
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        offerPercent: line.offerPercent,
        offerDiscount: line.offerDiscount,
        lineTotal: line.lineTotal,
      })),
    }))
    .filter((order) => {
      const text = [
        order.orderNumber,
        order.customerName,
        ...order.lines.flatMap(({ sku, itemName }) => [sku, itemName]),
      ]
        .join(" ")
        .toLowerCase();
      return words.every((word) => text.includes(word));
    });
}

export type OrderListItem = Awaited<ReturnType<typeof listOrders>>[number];

// Ringkasan per toko. Pesanan yang dibatalkan tidak ikut dijumlahkan.
export function summarizeOrders(list: OrderListItem[]) {
  return [...Map.groupBy(list, ({ customerId }) => customerId).values()].map((own) => {
    const counted = own.filter(({ deliveryStatus }) => deliveryStatus !== "CANCELLED");
    const sum = (pick: (order: OrderListItem) => number) =>
      counted.reduce((total, order) => total + pick(order), 0);
    return {
      customerId: own[0].customerId,
      customerName: own[0].customerName,
      orderCount: own.length,
      lastOrderedAt: own[0].createdAt,
      total: sum(({ total }) => total),
      customerDiscountTotal: sum(({ discount }) => discount),
      offerDiscountTotal: sum(({ lines }) =>
        lines.reduce((total, { offerDiscount }) => total + offerDiscount, 0),
      ),
    };
  });
}
