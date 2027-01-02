import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { customers, promotionItems, promotions, requests, variants } from "@/db/schema";
import type { TenantContext } from "@/db/types";
import { getCustomer, listItems } from "./items";
import { addDays } from "./text";

const PROMOTION_PAUSE_DAYS = 30;
const OPEN_REQUEST = ["PROCESSING", "WAITING_APPROVAL", "WAITING_CUSTOMER", "FAILED"] as const;

export type OldStockItem = {
  sku: string;
  itemName: string;
  productType: string;
  attributes: Record<string, string>;
  unitPrice: number;
  oldFreeStock: number;
  daysInStock: number;
};

export type OldStockCandidates = {
  customerId: string;
  customerName: string;
  items: OldStockItem[];
};

type PromotionRow = {
  status: (typeof promotions.$inferSelect)["status"];
  sentAt: Date | null;
  validUntil: Date | null;
  createdAt: Date;
};

// Sudah dikirim (atau gagal dikirim) dan masih dapat dipakai pelanggan.
export function isActivePromotion({ status, validUntil }: PromotionRow, now = new Date()) {
  if (status === "SEND_FAILED") return true;
  return (status === "SENT" || status === "ACCEPTED") && (!validUntil || validUntil > now);
}

// F03 aturan 19: masih menjadi usulan, atau dipromosikan dalam 30 hari terakhir.
function blocksNewProposal(promotion: PromotionRow, now: Date) {
  if (promotion.status === "PROPOSED" || isActivePromotion(promotion, now)) return true;
  return promotion.sentAt !== null && promotion.sentAt > addDays(now, -PROMOTION_PAUSE_DAYS);
}

export async function listPromotedSkus(
  ctx: TenantContext,
  customerIds: string[],
  db: Database = getDb(),
) {
  if (customerIds.length === 0) return [];
  return db
    .select({
      promotionId: promotions.id,
      customerId: promotions.customerId,
      sku: variants.sku,
      status: promotions.status,
      sentAt: promotions.sentAt,
      validUntil: promotions.validUntil,
      createdAt: promotions.createdAt,
    })
    .from(promotions)
    .innerJoin(promotionItems, eq(promotionItems.promotionId, promotions.id))
    .innerJoin(variants, eq(variants.id, promotionItems.variantId))
    .where(
      and(
        eq(promotions.workspaceId, ctx.workspaceId),
        inArray(promotions.customerId, customerIds),
      ),
    );
}

// Tanpa customerId: semua toko dan barang yang boleh diusulkan dalam pemeriksaan promosi.
// Dengan customerId: barang yang boleh ditawarkan di balasan pesanan toko itu.
export async function getOldStockCandidates(
  ctx: TenantContext,
  customerId?: string,
  db: Database = getDb(),
): Promise<OldStockCandidates[]> {
  const now = new Date();
  const shops = customerId
    ? [await getCustomer(ctx, customerId, db)]
    : await db
        .select()
        .from(customers)
        .where(
          and(eq(customers.workspaceId, ctx.workspaceId), eq(customers.companyId, ctx.companyId)),
        )
        .orderBy(asc(customers.name));
  const willing = shops.filter(({ promoConsent }) => promoConsent === "YES");
  if (willing.length === 0) return [];

  const busy = new Set<string>();
  if (!customerId) {
    const rows = await db
      .select({ customerId: requests.customerId })
      .from(requests)
      .where(
        and(
          inArray(requests.customerId, willing.map(({ id }) => id)),
          inArray(requests.status, [...OPEN_REQUEST]),
        ),
      );
    for (const row of rows) busy.add(row.customerId);
  }

  const items = (await listItems(ctx, undefined, db))
    .filter(({ active, oldFreeStock }) => active && oldFreeStock > 0)
    .toSorted((a, b) => b.daysInStock - a.daysInStock);
  const promoted = await listPromotedSkus(ctx, willing.map(({ id }) => id), db);
  const blocks = customerId ? isActivePromotion : blocksNewProposal;
  const blocked = new Set(
    promoted.filter((row) => blocks(row, now)).map((row) => `${row.customerId}/${row.sku}`),
  );

  return willing
    .filter(({ id }) => !busy.has(id))
    .map(({ id, name }) => ({
      customerId: id,
      customerName: name,
      items: items
        .filter(({ sku }) => !blocked.has(`${id}/${sku}`))
        .map((item) => ({
          sku: item.sku,
          itemName: item.itemName,
          productType: item.productType,
          attributes: item.attributes,
          unitPrice: item.unitPrice,
          oldFreeStock: item.oldFreeStock,
          daysInStock: item.daysInStock,
        })),
    }))
    .filter(({ items: allowed }) => allowed.length > 0);
}
