import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Database } from "@/db/client";
import * as t from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { countStock } from "@/pricing/batches";
import { listOrders, summarizeOrders } from "@/pricing/order-list";
import { createWorkspace, type TestWorkspace } from "./fixtures";
import { ordersToCsv } from "./order-csv";
import { changeSalesOrder } from "./orders";
import { addStock, createProduct, editProduct, listProductChanges } from "./products";

let db: Database;
let w: TestWorkspace;
const sales = () => w.ctx.salesId;
const invalid = { code: "INVALID_INPUT" };

beforeAll(async () => {
  db = await createTestDb();
}, 60_000);
beforeEach(async () => {
  w = await createWorkspace(db);
});

describe("menambah dan mengubah produk", () => {
  it("menambah batch hari ini tanpa mengubah batch lama (contoh S07)", async () => {
    const item = await addStock(w.ctx, sales(), { sku: "SPR-LTB-160", quantity: 50, unitPrice: 180_000 }, db);
    expect(item).toMatchObject({ onHand: 74, freeStock: 74, oldFreeStock: 24, daysInStock: 240, status: "OLD" });
    expect(item.batches.map(({ quantity }) => quantity)).toEqual([24, 50]);
  });

  it("mengurangi dari batch tertua dan menambah ke batch terbaru", async () => {
    const edit = (onHand: number) => editProduct(w.ctx, sales(), { sku: "SRB-AWN-50", onHand, unitPrice: 35_000 }, db);
    const quantities = async (onHand: number) => (await edit(onHand)).batches.map(({ quantity }) => quantity);
    expect(await quantities(45)).toEqual([5, 40]);
    expect(await quantities(70)).toEqual([5, 65]);
    expect(await quantities(0)).toEqual([]);
    const item = await edit(9);
    expect(item).toMatchObject({ onHand: 9, daysInStock: 0, status: "LOW" });
    expect(countStock(item.batches)).toBe(9);
  });

  it("menolak jumlah di bawah stok terkunci, harga 0, dan data yang sudah berubah", async () => {
    const edit = (onHand: number, unitPrice: number, seen?: { onHand: number; unitPrice: number }) =>
      editProduct(w.ctx, sales(), { sku: "SPR-MLB-180", onHand, unitPrice, seen }, db);
    await expect(edit(14, 200_000)).rejects.toMatchObject(invalid);
    await expect(edit(40, 0)).rejects.toMatchObject(invalid);
    await expect(edit(1.5, 200_000)).rejects.toMatchObject(invalid);
    await expect(edit(50, 200_000, { onHand: 39, unitPrice: 200_000 })).rejects.toMatchObject({ code: "STOCK_CHANGED" });
    await expect(edit(50, 200_000, { onHand: 40, unitPrice: 1 })).rejects.toMatchObject({ code: "PRICE_CHANGED" });
    expect(await w.item("SPR-MLB-180")).toMatchObject({ onHand: 40, unitPrice: 200_000 });
    expect(await listProductChanges(w.ctx, "SPR-MLB-180", db)).toEqual([]);
    expect((await edit(15, 210_000)).freeStock).toBe(0);
  });

  it("mencatat siapa yang mengubah beserta nilai lama dan baru", async () => {
    await editProduct(w.ctx, sales(), { sku: "SPR-MLB-180", onHand: 50, unitPrice: 210_000 }, db);
    expect(await listProductChanges(w.ctx, "SPR-MLB-180", db)).toMatchObject([
      { type: "EDIT", oldQuantity: 40, newQuantity: 50, oldPrice: 200_000, newPrice: 210_000, changedBy: sales() },
    ]);
  });

  it("membuat varian baru pada produk yang sudah ada, dan menolak SKU atau nama dobel", async () => {
    const product = { sku: "spr-mlb-120", productName: "sprei melati biru", variantName: "Single", unitPrice: 150_000, quantity: 6 };
    const item = await createProduct(w.ctx, sales(), product, db);
    const sibling = await w.item("SPR-MLB-180");
    expect(item).toMatchObject({
      sku: "SPR-MLB-120",
      itemName: "Sprei Melati Biru Single",
      productId: sibling.productId,
      attributes: { ukuran: "Single" },
      onHand: 6,
      status: "LOW",
    });
    await expect(createProduct(w.ctx, sales(), { ...product, variantName: "Lain" }, db)).rejects.toMatchObject(invalid);
    await expect(createProduct(w.ctx, sales(), { ...product, sku: "BARU" }, db)).rejects.toMatchObject(invalid);
    await expect(createProduct(w.ctx, sales(), { ...product, sku: "B2", variantName: "Lain", quantity: 0 }, db)).rejects.toMatchObject(invalid);
  });
});

describe("daftar pesanan dan CSV", () => {
  it("mencari, menyaring, dan meringkas tanpa pesanan yang dibatalkan", async () => {
    expect(await listOrders(w.ctx, {}, db)).toHaveLength(33);
    expect((await listOrders(w.ctx, { search: "mawar bedcover" }, db)).map(({ orderNumber }) => orderNumber)).toEqual(["INV-0418"]);
    const { id: customerId } = await w.customer("Toko Melur");
    const order = await w.order("SO-0002");
    const before = summarizeOrders(await listOrders(w.ctx, { customerId }, db))[0];
    await changeSalesOrder(w.ctx, order.id, sales(), { action: "CANCEL", reason: "Batal" }, db);
    const after = summarizeOrders(await listOrders(w.ctx, { customerId }, db))[0];
    expect(after.orderCount).toBe(before.orderCount);
    expect(before.total - after.total).toBe(order.total);
  });

  it("menulis satu baris per barang dan mengamankan isi sel", async () => {
    const order = await w.order("INV-0418");
    await db.update(t.orders).set({ note: '=1+1; kata "aneh"' }).where(eq(t.orders.id, order.id));
    const csv = ordersToCsv(await listOrders(w.ctx, { search: "INV-0418" }, db));
    const rows = csv.replace("\uFEFF", "").split("\r\n");
    expect(rows).toHaveLength(3);
    expect(rows[0].split(";")).toHaveLength(14);
    expect(rows[1]).toContain(";Toko Mawar;Web agen;Diterima;BDC-SNJ-180;Bedcover Senja King;4;350000;0;1400000;6;");
    expect(rows[1].endsWith(`"'=1+1; kata ""aneh"""`)).toBe(true);
  });
});
