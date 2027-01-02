import { and, asc, count, eq, gt, inArray, max } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { agents, customers, orders, promotionItems, promotions, variants } from "@/db/schema";
import type { TenantContext } from "@/db/types";
import { percentOf } from "./calculate";
import { getCustomer, listItems } from "./items";
import { listOrders } from "./order-list";

// Daftar toko untuk menu Pelanggan (S08), diurutkan menurut nama.
export async function listCustomers(ctx: TenantContext, db: Database = getDb()) {
  const rows = await db
    .select({
      id: customers.id,
      name: customers.name,
      discountPercent: customers.discountPercent,
      promoConsent: customers.promoConsent,
      // Kosong jika toko belum memiliki akun chat agen.
      phone: agents.phone,
      orderCount: count(orders.id),
      lastOrderedAt: max(orders.createdAt),
    })
    .from(customers)
    .leftJoin(agents, eq(agents.id, customers.agentId))
    .leftJoin(orders, eq(orders.customerId, customers.id))
    .where(and(eq(customers.workspaceId, ctx.workspaceId), eq(customers.companyId, ctx.companyId)))
    .groupBy(customers.id, agents.id)
    .orderBy(asc(customers.name));
  return rows;
}

// Tawaran yang masih dapat dipakai toko, dengan harga saat ini.
async function listOpenOffers(ctx: TenantContext, customerId: string, db: Database) {
  const rows = await db
    .select({
      promotionId: promotions.id,
      validUntil: promotions.validUntil,
      sku: variants.sku,
      discountPercent: promotionItems.discountPercent,
    })
    .from(promotions)
    .innerJoin(promotionItems, eq(promotionItems.promotionId, promotions.id))
    .innerJoin(variants, eq(variants.id, promotionItems.variantId))
    .where(
      and(
        eq(promotions.workspaceId, ctx.workspaceId),
        eq(promotions.customerId, customerId),
        inArray(promotions.status, ["SENT", "ACCEPTED"]),
        gt(promotions.validUntil, new Date()),
      ),
    )
    .orderBy(asc(promotions.validUntil));
  const items = new Map(
    (await listItems(ctx, rows.map(({ sku }) => sku), db)).map((item) => [item.sku, item]),
  );
  return rows.map((row) => {
    const { itemName, unitPrice, freeStock, daysInStock } = items.get(row.sku)!;
    return {
      ...row,
      itemName,
      unitPrice,
      offerPrice: unitPrice - percentOf(unitPrice, row.discountPercent),
      freeStock,
      daysInStock,
    };
  });
}

// Rincian satu toko: potongan, riwayat pembelian, tawaran aktif, akun, dan izin promosi.
export async function getCustomerDetail(
  ctx: TenantContext,
  customerId: string,
  db: Database = getDb(),
) {
  const customer = await getCustomer(ctx, customerId, db);
  const [agent] = customer.agentId
    ? await db.select({ phone: agents.phone }).from(agents).where(eq(agents.id, customer.agentId))
    : [];
  return {
    id: customer.id,
    name: customer.name,
    discountPercent: customer.discountPercent,
    phone: agent?.phone ?? null,
    promoConsent: customer.promoConsent,
    consentAt: customer.consentAt,
    consentSource: customer.consentSource,
    orders: await listOrders(ctx, { customerId }, db),
    offers: customer.promoConsent === "YES" ? await listOpenOffers(ctx, customerId, db) : [],
  };
}
