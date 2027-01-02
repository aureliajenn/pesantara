import { and, count, eq, sql } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import type { Database } from "./client";
import { hashPassword, verifyPassword } from "./password";
import * as t from "./schema";
import { seedWorkspace } from "./seed";
import { createTestDb } from "./test-db";

let db: Database;
let first: Awaited<ReturnType<typeof seedWorkspace>>;
let second: Awaited<ReturnType<typeof seedWorkspace>>;

beforeAll(async () => {
  db = await createTestDb();
  first = await seedWorkspace(db, "DEMO");
  second = await seedWorkspace(db, "DEMO");
}, 60_000);

async function constraintOf(action: PromiseLike<unknown>) {
  try {
    await action;
    return null;
  } catch (error) {
    return ((error as Error).cause as { constraint?: string }).constraint;
  }
}

const customerNamed = async (name: string) => {
  const [customer] = await db
    .select()
    .from(t.customers)
    .where(and(eq(t.customers.companyId, first.companyId), eq(t.customers.name, name)));
  return customer;
};

describe("data contoh", () => {
  it("memberi dua salinan demo SKU dan nomor pesanan yang sama", async () => {
    const variants = await db.select().from(t.variants).where(eq(t.variants.sku, "SPR-MLB-180"));
    const orders = await db.select().from(t.orders).where(eq(t.orders.orderNumber, "SO-0007"));
    for (const rows of [variants, orders]) {
      expect(rows.map((row) => row.workspaceId).sort()).toEqual(
        [first.workspaceId, second.workspaceId].sort(),
      );
    }
  });

  it("memuat 8 penjual, 13 toko, dan 10 varian", async () => {
    const counts = await Promise.all([
      db.$count(t.companies, eq(t.companies.workspaceId, first.workspaceId)),
      db.$count(t.customers, eq(t.customers.companyId, first.companyId)),
      db.$count(t.variants, eq(t.variants.workspaceId, first.workspaceId)),
    ]);
    expect(counts).toEqual([8, 13, 10]);
  });

  it("menjaga stok di gudang sama dengan jumlah batch", async () => {
    const rows = await db
      .select({
        onHand: t.stock.onHand,
        batches: sql<number>`sum(${t.stockBatches.quantityLeft})::int`,
      })
      .from(t.stock)
      .innerJoin(t.stockBatches, eq(t.stockBatches.variantId, t.stock.variantId))
      .groupBy(t.stock.id);
    expect(rows).toHaveLength(20);
    for (const row of rows) expect(row.batches).toBe(row.onHand);
  });

  it("menjaga stok terkunci sama dengan isi pesanan yang disiapkan", async () => {
    const reserved = await db
      .select({
        variantId: t.orderLines.variantId,
        quantity: sql<number>`sum(${t.orderLines.quantity})::int`,
      })
      .from(t.orderLines)
      .innerJoin(t.orders, eq(t.orders.id, t.orderLines.orderId))
      .where(
        and(
          eq(t.orders.workspaceId, first.workspaceId),
          eq(t.orders.deliveryStatus, "PREPARING"),
        ),
      )
      .groupBy(t.orderLines.variantId);
    const expected = new Map(reserved.map((row) => [row.variantId, row.quantity]));
    const stock = await db.select().from(t.stock).where(eq(t.stock.workspaceId, first.workspaceId));
    for (const row of stock) expect(row.locked).toBe(expected.get(row.variantId) ?? 0);
  });

  it("memuat kasus F02: subtotal Rp7.500.000, potongan 6%, total Rp7.050.000", async () => {
    const { id } = await customerNamed("Toko Mawar");
    const [card] = await db
      .select({ content: t.cards.content })
      .from(t.cards)
      .innerJoin(t.requests, eq(t.requests.id, t.cards.requestId))
      .where(eq(t.requests.customerId, id));
    expect(card.content).toMatchObject({
      type: "ORDER",
      quote: { subtotal: 7_500_000, customerDiscountAmount: 450_000, total: 7_050_000 },
    });
  });

  it("menandai hanya pesan pelanggan terakhir sebagai belum dibaca", async () => {
    const unread = await db
      .select({ text: t.messages.text })
      .from(t.messages)
      .where(
        and(
          eq(t.messages.workspaceId, first.workspaceId),
          eq(t.messages.sender, "CUSTOMER"),
          sql`${t.messages.readBySalesAt} is null`,
        ),
      );
    expect(unread).toHaveLength(3);
    expect(unread.map(({ text }) => text)).toContain("Yang melati, king");
  });

  it("menghapus satu salinan tanpa menyentuh salinan lain", async () => {
    const temporary = await seedWorkspace(db, "DEMO");
    await db.delete(t.workspaces).where(eq(t.workspaces.id, temporary.workspaceId));
    const left = await db
      .select({ workspaceId: t.orders.workspaceId, orders: count() })
      .from(t.orders)
      .groupBy(t.orders.workspaceId);
    expect(left).toHaveLength(2);
  });
});

describe("aturan di basis data", () => {
  it("menolak stok terkunci di atas stok gudang atau di bawah 0", async () => {
    const mine = eq(t.stock.workspaceId, first.workspaceId);
    expect(await constraintOf(db.update(t.stock).set({ locked: 1000 }).where(mine))).toBe("stock_locked");
    expect(await constraintOf(db.update(t.stock).set({ locked: -1 }).where(mine))).toBe("stock_locked");
  });

  it("menolak permintaan terbuka kedua untuk toko yang sama", async () => {
    const { id: customerId, workspaceId } = await customerNamed("Toko Mawar");
    expect(await constraintOf(db.insert(t.requests).values({ workspaceId, customerId }))).toBe("requests_one_open");
  });

  it("menolak pesanan kedua untuk satu permintaan", async () => {
    const [order] = await db
      .select()
      .from(t.orders)
      .where(and(eq(t.orders.workspaceId, first.workspaceId), eq(t.orders.orderNumber, "SO-0007")));
    const copy = { ...order, id: undefined, orderNumber: "SO-9999" };
    expect(await constraintOf(db.insert(t.orders).values(copy))).toBe("orders_requestId_unique");
  });

  it("menolak arti kedua untuk istilah yang sama di satu toko", async () => {
    const [term] = await db.select().from(t.learnedTerms).limit(1);
    const copy = { ...term, id: undefined };
    expect(await constraintOf(db.insert(t.learnedTerms).values(copy))).toBe(
      "learned_terms_customerId_term_unique",
    );
  });

  it("hanya mengizinkan satu workspace tim", async () => {
    await db.insert(t.workspaces).values({ type: "TEAM" });
    expect(await constraintOf(db.insert(t.workspaces).values({ type: "TEAM" }))).toBe("workspaces_one_team");
  });
});

it("memeriksa kata sandi dari hash", async () => {
  const stored = await hashPassword("contoh-saja");
  expect(stored).not.toContain("contoh-saja");
  expect(await verifyPassword("contoh-saja", stored)).toBe(true);
  expect(await verifyPassword("salah", stored)).toBe(false);
  expect(await verifyPassword("contoh-saja", "rusak")).toBe(false);
});
