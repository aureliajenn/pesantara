import { and, eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Database } from "@/db/client";
import * as t from "@/db/schema";
import { seedWorkspace } from "@/db/seed";
import { createTestDb } from "@/db/test-db";
import type { TenantContext } from "@/db/types";
import { getPurchaseHistory } from "./history";
import type { Item } from "./items";
import { buildQuote, checkStockAndPrice } from "./quote";

const draft = (sku: string, quantity: number, sourceText = sku) => ({
  sku,
  sourceText,
  requestedQty: quantity,
  proposedQty: quantity,
});

describe("buildQuote", () => {
  const items = (freeStock: number) =>
    new Map([["A", { sku: "A", itemName: "Barang A", freeStock, unitPrice: 1_000 } as Item]]);
  const quote = (freeStock: number, quantity: number, waiting: [string, number][] = []) =>
    buildQuote({
      lines: [draft("A", quantity)],
      items: items(freeStock),
      customerDiscountPercent: 0,
      waitingDrafts: waiting.map(([customerName, count]) => ({ customerName, sku: "A", quantity: count })),
    }).lines[0];

  it("mengusulkan jumlah yang tersedia jika stok kurang (F02 kasus 2)", () => {
    expect(quote(12, 20)).toMatchObject({
      requestedQty: 20,
      proposedQty: 12,
      lineTotal: 12_000,
      stockWarning: "Hanya tersedia 12 dari 20.",
    });
  });

  it("menandai barang yang habis", () => {
    expect(quote(0, 5)).toMatchObject({ proposedQty: 0, stockWarning: "Stok habis. Diminta 5." });
  });

  it("memperingatkan rebutan stok (F02 kasus 3)", () => {
    expect(quote(25, 20, [["Toko Kenanga", 10]]).competingDraftsWarning).toBe(
      "Toko Kenanga juga menunggu 10 buah barang ini. Kalau pesanannya disetujui, stok tersisa 15.",
    );
    expect(quote(30, 20, [["Toko Kenanga", 10]]).competingDraftsWarning).toBeUndefined();
  });

  it("menggabungkan barang yang sama", () => {
    const merged = buildQuote({
      lines: [draft("A", 3, "tiga"), draft("A", 4, "empat")],
      items: items(5),
      customerDiscountPercent: 0,
    });
    expect(merged.lines).toMatchObject([{ sourceText: "tiga; empat", requestedQty: 7, proposedQty: 5 }]);
  });

  it.each([0, -3, 1.5, Number.NaN])("menolak jumlah %s", (quantity) => {
    expect(() => quote(10, quantity)).toThrow("bilangan bulat");
  });
});

describe("checkStockAndPrice", () => {
  let db: Database;
  let ctx: TenantContext;
  const shop = async (name: string) => {
    const [row] = await db
      .select()
      .from(t.customers)
      .where(and(eq(t.customers.companyId, ctx.companyId), eq(t.customers.name, name)));
    return row.id;
  };

  beforeAll(async () => {
    db = await createTestDb();
  }, 60_000);
  beforeEach(async () => {
    ctx = await seedWorkspace(db, "DEMO");
  });

  it("memakai stok, harga, potongan, dan draf toko lain dari basis data", async () => {
    const quote = await checkStockAndPrice(
      ctx,
      await shop("Toko Mawar"),
      [draft("SPR-MLB-180", 20), draft("BDC-SNJ-180", 10)],
      db,
    );
    expect(quote).toMatchObject({ subtotal: 7_500_000, customerDiscountPercent: 6, total: 7_050_000 });
    expect(quote.lines[0].competingDraftsWarning).toContain("Toko Kenanga juga menunggu 10 buah");
    expect(quote.lines[1].competingDraftsWarning).toBeUndefined();
  });

  it("menerapkan promosi yang masih berlaku saja", async () => {
    const check = async (name: string, sku: string) =>
      (await checkStockAndPrice(ctx, await shop(name), [draft(sku, 1)], db)).lines[0].offerPercent;
    expect(await check("Toko Cempaka", "SPR-LTB-180")).toBe(10); // SENT
    expect(await check("Toko Cempaka", "SPR-LTB-160")).toBe(0); // barang lain
    expect(await check("Toko Mawar", "SPR-LTB-160")).toBe(0); // masih usulan
    expect(await check("Toko Teratai", "BDC-LTB-160")).toBe(0); // gagal dikirim
    expect(await check("Toko Kenanga", "BDC-LTB-160")).toBe(0); // sudah dipakai
    expect(await check("Toko Kemuning", "SPR-LTB-180")).toBe(0); // ditolak pelanggan

    await db.update(t.promotions).set({ validUntil: new Date(Date.now() - 1_000) });
    expect(await check("Toko Cempaka", "SPR-LTB-180")).toBe(0); // lewat 7 hari
  });

  it("tidak mengubah stok", async () => {
    const read = () => db.select().from(t.stock).where(eq(t.stock.workspaceId, ctx.workspaceId)).orderBy(t.stock.id);
    const before = await read();
    await checkStockAndPrice(ctx, await shop("Toko Mawar"), [draft("SPR-MLB-180", 20)], db);
    expect(await read()).toEqual(before);
  });

  it("menolak barang atau toko milik workspace dan penjual lain", async () => {
    const other = await seedWorkspace(db, "DEMO");
    const mawar = await shop("Toko Mawar");
    const lines = [draft("SPR-MLB-180", 1)];
    await expect(checkStockAndPrice(other, mawar, lines, db)).rejects.toMatchObject({ code: "NOT_FOUND" });
    const [linen] = await db
      .select()
      .from(t.companies)
      .where(and(eq(t.companies.workspaceId, ctx.workspaceId), eq(t.companies.name, "Linen Awan")));
    const linenCtx = { workspaceId: ctx.workspaceId, companyId: linen.id };
    const [linenShop] = await db.select().from(t.customers).where(eq(t.customers.companyId, linen.id));
    await expect(checkStockAndPrice(linenCtx, linenShop.id, lines, db)).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(
      checkStockAndPrice(ctx, mawar, [draft("TIDAK-ADA", 1)], db),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(checkStockAndPrice(ctx, mawar, [], db)).rejects.toMatchObject({ code: "INVALID_INPUT" });
  });

  it("memberi riwayat pembelian beberapa toko, terbaru lebih dahulu", async () => {
    const ids = [await shop("Toko Mawar"), await shop("Toko Anyelir")];
    const history = await getPurchaseHistory(ctx, ids, db);
    const of = (name: string) => history.find(({ customerName }) => customerName === name)!;
    expect(of("Toko Mawar").orders.map(({ orderNumber }) => orderNumber)).toEqual([
      "INV-0431",
      "INV-0418",
      "INV-0402",
      "INV-0389",
    ]);
    expect(of("Toko Mawar").orders[1].lines).toHaveLength(2);
    expect(of("Toko Anyelir").orders).toEqual([]);
  });
});
