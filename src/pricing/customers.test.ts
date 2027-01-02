import { and, eq } from "drizzle-orm";
import { beforeAll, expect, it } from "vitest";
import type { Database } from "@/db/client";
import * as t from "@/db/schema";
import { seedWorkspace } from "@/db/seed";
import { createTestDb } from "@/db/test-db";
import { getCustomerDetail, listCustomers } from "./customers";

let db: Database;
let ctx: Awaited<ReturnType<typeof seedWorkspace>>;

beforeAll(async () => {
  db = await createTestDb();
  ctx = await seedWorkspace(db, "DEMO");
  await seedWorkspace(db, "DEMO");
}, 60_000);

const find = async (name: string) => (await listCustomers(ctx, db)).find((shop) => shop.name === name)!;

it("menampilkan hanya toko milik penjual ini beserta jumlah pesanannya", async () => {
  const shops = await listCustomers(ctx, db);
  expect(shops).toHaveLength(13);
  expect(shops.map(({ name }) => name)).toEqual(shops.map(({ name }) => name).toSorted());
  expect(await find("Toko Mawar")).toMatchObject({ discountPercent: 6, orderCount: 4, phone: "081200000001", promoConsent: "YES" });
  expect((await find("Toko Mawar")).lastOrderedAt).toBeInstanceOf(Date);
  expect(await find("Toko Anyelir")).toMatchObject({ orderCount: 0, lastOrderedAt: null });
  expect(await find("Toko Dahlia")).toMatchObject({ phone: null });
});

it("menampilkan riwayat dan tawaran aktif tanpa kata sandi", async () => {
  const { id } = await find("Toko Cempaka");
  const detail = await getCustomerDetail(ctx, id, db);
  expect(detail.orders.map(({ orderNumber }) => orderNumber)).toEqual(["INV-0430", "INV-0410"]);
  expect(detail.offers).toMatchObject([{ sku: "SPR-LTB-180", discountPercent: 10, unitPrice: 200_000, offerPrice: 180_000 }]);
  expect(JSON.stringify(detail)).not.toContain("passwordHash");

  await db.update(t.customers).set({ promoConsent: "NO" }).where(eq(t.customers.id, id));
  expect((await getCustomerDetail(ctx, id, db)).offers).toEqual([]);
});

it("menolak toko milik penjual lain", async () => {
  const [other] = await db
    .select({ id: t.customers.id })
    .from(t.customers)
    .innerJoin(t.companies, eq(t.companies.id, t.customers.companyId))
    .where(and(eq(t.customers.workspaceId, ctx.workspaceId), eq(t.companies.name, "Linen Awan")));
  await expect(getCustomerDetail(ctx, other.id, db)).rejects.toMatchObject({ code: "NOT_FOUND" });
});
