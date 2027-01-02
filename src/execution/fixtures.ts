import { and, desc, eq } from "drizzle-orm";
import type { Database } from "@/db/client";
import * as t from "@/db/schema";
import { seedWorkspace } from "@/db/seed";
import type { CardContent } from "@/db/types";
import { listItems } from "@/pricing/items";

// Hanya untuk tes: satu salinan data contoh beserta jalan pintas untuk membacanya.
export async function createWorkspace(db: Database) {
  const ctx = await seedWorkspace(db, "DEMO");
  const customer = async (name: string) => {
    const [row] = await db
      .select()
      .from(t.customers)
      .where(and(eq(t.customers.companyId, ctx.companyId), eq(t.customers.name, name)));
    return row;
  };
  const request = async (name: string) => {
    const [row] = await db
      .select()
      .from(t.requests)
      .where(eq(t.requests.customerId, (await customer(name)).id))
      .orderBy(desc(t.requests.createdAt))
      .limit(1);
    return row;
  };
  const card = async (name: string) => {
    const [row] = await db
      .select()
      .from(t.cards)
      .where(eq(t.cards.requestId, (await request(name)).id))
      .orderBy(desc(t.cards.createdAt))
      .limit(1);
    return row;
  };
  const item = async (sku: string) => (await listItems(ctx, [sku], db))[0];
  const order = async (orderNumber: string) => {
    const [row] = await db
      .select()
      .from(t.orders)
      .where(and(eq(t.orders.workspaceId, ctx.workspaceId), eq(t.orders.orderNumber, orderNumber)));
    return row;
  };
  const promotions = async (name: string) =>
    db
      .select()
      .from(t.promotions)
      .where(eq(t.promotions.customerId, (await customer(name)).id))
      .orderBy(desc(t.promotions.createdAt));
  const messages = async (name: string) =>
    db
      .select()
      .from(t.messages)
      .where(eq(t.messages.customerId, (await customer(name)).id))
      .orderBy(desc(t.messages.createdAt));
  // Permintaan baru untuk toko yang tidak memiliki permintaan terbuka.
  const newRequest = async (name: string, channel: "WEB" | "WHATSAPP" = "WEB") => {
    const [row] = await db
      .insert(t.requests)
      .values({ workspaceId: ctx.workspaceId, customerId: (await customer(name)).id, channel })
      .returning();
    return row;
  };
  return { ctx, customer, request, card, item, order, promotions, messages, newRequest };
}

export type TestWorkspace = Awaited<ReturnType<typeof createWorkspace>>;

// Kartu seperti yang dikirim agen: angkanya sengaja salah karena harus dihitung ulang kode.
export function orderContent(
  lines: [sku: string, quantity: number][],
  offers: { sku: string; discountPercent: number }[] = [],
): CardContent {
  return {
    type: "ORDER",
    quote: {
      lines: lines.map(([sku, quantity]) => ({
        sku,
        sourceText: `${sku} ${quantity}`,
        requestedQty: quantity,
        proposedQty: quantity,
        itemName: "",
        freeStock: 0,
        unitPrice: 1,
        offerPercent: 0,
        offerDiscount: 0,
        lineTotal: 1,
      })),
      subtotal: 1,
      customerDiscountPercent: 99,
      customerDiscountAmount: 0,
      total: 1,
    },
    offers: offers.map((offer) => ({ ...offer, daysInStock: 0, reason: "Cocok dengan riwayatnya" })),
    termSuggestions: [],
  };
}
