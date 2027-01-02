import { and, desc, eq, gt, inArray } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { customers, promotionItems, promotions, variants } from "@/db/schema";
import type { TenantContext } from "@/db/types";

export type ActiveOffer = { sku: string; discountPercent: number; promotionId?: string };

// Penawaran dan promosi yang sudah terkirim, belum dipakai, dan masih berlaku (F03 aturan 5).
export async function getActiveOffers(
  ctx: TenantContext,
  customerId: string,
  db: Database = getDb(),
): Promise<ActiveOffer[]> {
  return db
    .select({
      sku: variants.sku,
      discountPercent: promotionItems.discountPercent,
      promotionId: promotions.id,
    })
    .from(promotions)
    .innerJoin(promotionItems, eq(promotionItems.promotionId, promotions.id))
    .innerJoin(customers, eq(customers.id, promotions.customerId))
    .innerJoin(variants, eq(variants.id, promotionItems.variantId))
    .where(
      and(
        eq(promotions.workspaceId, ctx.workspaceId),
        eq(promotions.customerId, customerId),
        eq(customers.promoConsent, "YES"),
        inArray(promotions.status, ["SENT", "ACCEPTED"]),
        gt(promotions.validUntil, new Date()),
      ),
    )
    .orderBy(desc(promotionItems.discountPercent));
}
