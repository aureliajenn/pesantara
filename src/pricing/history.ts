import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { customers, orderLines, orders, products, variants } from "@/db/schema";
import type { TenantContext } from "@/db/types";

export type PurchaseHistory = {
  customerId: string;
  customerName: string;
  orders: {
    orderNumber: string;
    orderedAt: Date;
    lines: {
      sku: string;
      productName: string;
      variantName: string;
      productType: string;
      attributes: Record<string, string>;
      quantity: number;
    }[];
  }[];
};

// Pesanan yang dibatalkan tidak dihitung sebagai pembelian.
export async function getPurchaseHistory(
  ctx: TenantContext,
  customerIds: string[],
  db: Database = getDb(),
): Promise<PurchaseHistory[]> {
  if (customerIds.length === 0) return [];
  const shops = await db
    .select({ customerId: customers.id, customerName: customers.name })
    .from(customers)
    .where(
      and(
        eq(customers.workspaceId, ctx.workspaceId),
        eq(customers.companyId, ctx.companyId),
        inArray(customers.id, customerIds),
      ),
    );
  if (shops.length === 0) return [];
  const rows = await db
    .select({
      customerId: orders.customerId,
      orderNumber: orders.orderNumber,
      orderedAt: orders.createdAt,
      sku: variants.sku,
      productName: products.name,
      variantName: variants.name,
      productType: products.type,
      attributes: variants.attributes,
      quantity: orderLines.quantity,
    })
    .from(orders)
    .innerJoin(orderLines, eq(orderLines.orderId, orders.id))
    .innerJoin(variants, eq(variants.id, orderLines.variantId))
    .innerJoin(products, eq(products.id, variants.productId))
    .where(
      and(
        inArray(orders.customerId, shops.map(({ customerId }) => customerId)),
        ne(orders.deliveryStatus, "CANCELLED"),
      ),
    )
    .orderBy(desc(orders.createdAt));

  const rowsOfShop = Map.groupBy(rows, ({ customerId }) => customerId);
  return shops.map((shop) => ({
    ...shop,
    orders: [
      ...Map.groupBy(rowsOfShop.get(shop.customerId) ?? [], (row) => row.orderNumber).values(),
    ].map((lines) => ({
      orderNumber: lines[0].orderNumber,
      orderedAt: lines[0].orderedAt,
      lines: lines.map(({ sku, productName, variantName, productType, attributes, quantity }) => ({
        sku,
        productName,
        variantName,
        productType,
        attributes,
        quantity,
      })),
    })),
  }));
}
