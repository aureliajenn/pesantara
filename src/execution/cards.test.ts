import { and, eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Database } from "@/db/client";
import * as t from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { cardRevision, saveCard } from "@/pricing/drafts";
import { approveCard, editOrderCard, refreshOrderCard, rejectCard } from "./cards";
import { createWorkspace, orderContent, type TestWorkspace } from "./fixtures";

let db: Database;
let w: TestWorkspace;
const sales = () => w.ctx.salesId;
const setPrice = (sku: string, unitPrice: number) =>
  db.update(t.variants).set({ unitPrice }).where(and(eq(t.variants.sku, sku), eq(t.variants.workspaceId, w.ctx.workspaceId)));

beforeAll(async () => {
  db = await createTestDb();
}, 60_000);
beforeEach(async () => {
  w = await createWorkspace(db);
});

describe("menyetujui pesanan", () => {
  it("mengunci stok dan membuat pesanan tanpa mengirim pesan (F04 kasus 1)", async () => {
    const before = (await w.messages("Toko Mawar")).length;
    const card = await w.card("Toko Mawar");
    const result = await approveCard(w.ctx, card.id, sales(), { revision: cardRevision(card.content) }, db);

    expect(result).toMatchObject({ type: "ORDER", orderNumber: "SO-0008" });
    expect(await w.item("SPR-MLB-180")).toMatchObject({ onHand: 40, locked: 35, freeStock: 5 });
    expect(await w.item("BDC-SNJ-180")).toMatchObject({ onHand: 35, locked: 15 });
    expect(await w.order("SO-0008")).toMatchObject({
      subtotal: 7_500_000,
      discount: 450_000,
      total: 7_050_000,
      deliveryStatus: "PREPARING",
      approvedBy: sales(),
    });
    expect(await w.request("Toko Mawar")).toMatchObject({ status: "COMPLETED" });
    expect(await w.card("Toko Mawar")).toMatchObject({ status: "APPROVED", approvedBy: sales() });
    expect(await w.messages("Toko Mawar")).toHaveLength(before);
    expect((await w.promotions("Toko Mawar")).map(({ source }) => source)).toEqual(["AI"]);
  });

  it("hanya dapat disetujui satu kali", async () => {
    const card = await w.card("Toko Mawar");
    await approveCard(w.ctx, card.id, sales(), {}, db);
    await expect(approveCard(w.ctx, card.id, sales(), {}, db)).rejects.toMatchObject({ code: "CARD_CLOSED" });
    await expect(rejectCard(w.ctx, card.id, sales(), "salah", db)).rejects.toMatchObject({ code: "CARD_CLOSED" });
    expect((await w.item("SPR-MLB-180")).locked).toBe(35);
  });

  it("berhenti jika stok dipakai pesanan lain, lalu memperbarui kartunya (F04 kasus 2)", async () => {
    await approveCard(w.ctx, (await w.card("Toko Kenanga")).id, sales(), {}, db);
    const card = await w.card("Toko Mawar");
    await expect(approveCard(w.ctx, card.id, sales(), {}, db)).rejects.toMatchObject({
      code: "STOCK_CHANGED",
      message: "Stok berubah: Sprei Melati Biru King tersisa 15, perlu 20. Periksa kembali kartu ini.",
    });
    expect((await w.item("SPR-MLB-180")).locked).toBe(25);
    expect((await w.item("BDC-SNJ-180")).locked).toBe(5);
    expect(await w.order("SO-0009")).toBeUndefined();

    const updated = await w.card("Toko Mawar");
    expect(updated).toMatchObject({
      status: "PENDING",
      content: { quote: { lines: [{ proposedQty: 15, stockWarning: "Hanya tersedia 15 dari 20." }, {}] } },
    });
    await approveCard(w.ctx, card.id, sales(), { revision: cardRevision(updated.content) }, db);
    expect((await w.item("SPR-MLB-180")).freeStock).toBe(0);
  });

  it("berhenti jika harga berubah, dan pesanan lama tidak ikut berubah", async () => {
    await approveCard(w.ctx, (await w.card("Toko Kenanga")).id, sales(), {}, db);
    const old = await w.order("SO-0008");
    await setPrice("BDC-SNJ-180", 360_000);
    const card = await w.card("Toko Mawar");
    await refreshOrderCard(w.ctx, card.id, db);
    await expect(
      approveCard(w.ctx, card.id, sales(), { revision: cardRevision(card.content) }, db),
    ).rejects.toMatchObject({ code: "PRICE_CHANGED" });
    expect(await w.card("Toko Mawar")).toMatchObject({
      content: { quote: { lines: [{}, { unitPrice: 360_000, lineTotal: 3_600_000 }] } },
    });
    await setPrice("SPR-MLB-180", 1_000);
    expect(await w.order("SO-0008")).toEqual(old);
  });

  it("berhenti walaupun harga berubah tanpa kartu dimuat ulang", async () => {
    await setPrice("SPR-MLB-180", 190_000);
    const card = await w.card("Toko Mawar");
    await expect(approveCard(w.ctx, card.id, sales(), {}, db)).rejects.toMatchObject({ code: "PRICE_CHANGED" });
    expect((await w.item("SPR-MLB-180")).locked).toBe(15);
    await expect(approveCard(w.ctx, card.id, sales(), {}, db)).resolves.toMatchObject({ type: "ORDER" });
  });

  it("menolak kartu setelah ada pesan baru (F04 kasus 3)", async () => {
    const card = await w.card("Toko Mawar");
    await db.update(t.requests).set({ version: 3 }).where(eq(t.requests.id, card.requestId));
    await expect(approveCard(w.ctx, card.id, sales(), {}, db)).rejects.toMatchObject({ code: "CARD_OUTDATED" });
    expect((await w.item("SPR-MLB-180")).locked).toBe(15);
  });

  it("menolak barang yang habis sampai dihapus dari kartu", async () => {
    const card = await w.card("Toko Kamboja");
    await expect(approveCard(w.ctx, card.id, sales(), {}, db)).rejects.toMatchObject({ code: "STOCK_CHANGED" });
    await editOrderCard(w.ctx, card.id, { lines: [{ sku: "SPR-MWB-180", quantity: 6 }] }, db);
    await expect(approveCard(w.ctx, card.id, sales(), {}, db)).resolves.toMatchObject({ type: "ORDER" });
  });

  it("memakai promosi satu kali saja", async () => {
    const [promotion] = await w.promotions("Toko Cempaka");
    const { id, version } = await w.request("Toko Cempaka");
    await saveCard(w.ctx, id, version, orderContent([["SPR-LTB-180", 5]]), db);
    await approveCard(w.ctx, (await w.card("Toko Cempaka")).id, sales(), {}, db);
    const order = await w.order("SO-0008");
    expect(order).toMatchObject({ subtotal: 900_000, discount: 27_000, total: 873_000 });
    expect((await w.promotions("Toko Cempaka"))[0]).toMatchObject({ id: promotion.id, status: "USED", orderId: order.id });

    const next = await w.newRequest("Toko Cempaka");
    await saveCard(w.ctx, next.id, 1, orderContent([["SPR-LTB-180", 5]]), db);
    expect(await w.card("Toko Cempaka")).toMatchObject({ content: { quote: { subtotal: 1_000_000 } } });
  });

  it("menyimpan istilah hanya jika sales memilih Ingat", async () => {
    const terms = async () =>
      db.select().from(t.learnedTerms).where(eq(t.learnedTerms.customerId, (await w.customer("Toko Mawar")).id));
    const card = await w.card("Toko Mawar");
    if (card.content.type !== "ORDER") throw new Error();
    await expect(
      approveCard(w.ctx, card.id, sales(), { rememberTerms: [{ term: "lain", productId: card.id }] }, db),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(await w.order("SO-0008")).toBeUndefined();
    expect(await terms()).toHaveLength(0);
    await approveCard(w.ctx, card.id, sales(), { rememberTerms: card.content.termSuggestions }, db);
    expect(await terms()).toMatchObject([{ term: "bunga biru", productName: "Sprei Melati Biru", source: "LEARNED" }]);
  });

  it("menolak sales dan kartu dari salinan lain", async () => {
    const other = await createWorkspace(db);
    const card = await w.card("Toko Mawar");
    await expect(approveCard(w.ctx, card.id, other.ctx.salesId, {}, db)).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(approveCard(other.ctx, card.id, other.ctx.salesId, {}, db)).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});

describe("pertanyaan, jawaban, dan penolakan", () => {
  it("mengirim pertanyaan lalu menunggu pelanggan", async () => {
    const card = await w.card("Toko Anggrek");
    const result = await approveCard(w.ctx, card.id, sales(), {}, db);
    const [message] = await w.messages("Toko Anggrek");
    expect(result).toEqual({ type: "MESSAGE", messageId: message.id });
    expect(message).toMatchObject({ sender: "SALES", deliveryStatus: "SENT" });
    expect(message.text).toContain("Melati Biru atau Mawar Biru");
    expect(await w.request("Toko Anggrek")).toMatchObject({ status: "WAITING_CUSTOMER" });
  });

  it("mengirim jawaban yang diubah sales dan menyimpan isi akhirnya", async () => {
    const card = await w.card("Toko Cempaka");
    await approveCard(w.ctx, card.id, sales(), { replyText: "Ada 25, Kak." }, db);
    expect((await w.messages("Toko Cempaka"))[0].text).toBe("Ada 25, Kak.");
    expect(await w.request("Toko Cempaka")).toMatchObject({ status: "ANSWERED" });
    expect(await w.card("Toko Cempaka")).toMatchObject({ content: { replyText: "Ada 25, Kak." } });
  });

  it("tidak mengirim jawaban kosong jika datanya tidak ditemukan", async () => {
    const { id, version } = await w.request("Toko Cempaka");
    const cardId = await saveCard(w.ctx, id, version, { type: "ANSWER", dataNotFound: true, facts: [] }, db);
    await expect(approveCard(w.ctx, cardId, sales(), {}, db)).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(await w.card("Toko Cempaka")).toMatchObject({ status: "PENDING" });
  });

  it("menolak kartu dengan alasan, tanpa pesan dan tanpa perubahan stok (F04 kasus 4)", async () => {
    const before = (await w.messages("Toko Mawar")).length;
    const card = await w.card("Toko Mawar");
    await expect(rejectCard(w.ctx, card.id, sales(), "  ", db)).rejects.toMatchObject({ code: "INVALID_INPUT" });
    await rejectCard(w.ctx, card.id, sales(), "Pelanggan membatalkan lewat telepon", db);
    expect(await w.request("Toko Mawar")).toMatchObject({ status: "REJECTED" });
    expect(await w.messages("Toko Mawar")).toHaveLength(before);
    expect((await w.item("SPR-MLB-180")).locked).toBe(15);
  });
});

describe("mengubah kartu", () => {
  it("menghitung ulang harga dan menyimpan kata asli pelanggan", async () => {
    const card = await w.card("Toko Mawar");
    const edited = await editOrderCard(
      w.ctx,
      card.id,
      {
        lines: [
          { sku: "SPR-MWB-180", quantity: 10, replacesSku: "SPR-MLB-180" },
          { sku: "BDC-SNJ-180", quantity: 5 },
        ],
        offers: [{ sku: "BDC-LTB-160", discountPercent: 15 }],
        note: " Kirim pagi ",
      },
      db,
    );
    expect(edited.content).toMatchObject({
      quote: {
        lines: [
          { sku: "SPR-MWB-180", sourceText: "sprei bunga biru 20", requestedQty: 20, proposedQty: 10 },
          { sku: "BDC-SNJ-180", proposedQty: 5 },
        ],
        subtotal: 3_800_000,
        total: 3_572_000,
      },
      offers: [{ sku: "BDC-LTB-160", discountPercent: 15, daysInStock: 285 }],
      note: "Kirim pagi",
    });
    const refreshed = await refreshOrderCard(w.ctx, card.id, db);
    expect(refreshed.revision).toBe(edited.revision);
    await approveCard(w.ctx, card.id, sales(), { revision: edited.revision }, db);
    expect(await w.order("SO-0008")).toMatchObject({ total: 3_572_000, note: "Kirim pagi" });
  });

  it.each([
    ["jumlah di atas stok bebas", { lines: [{ sku: "SPR-MLB-180", quantity: 26 }] }, "STOCK_CHANGED"],
    ["jumlah 0", { lines: [{ sku: "SPR-MLB-180", quantity: 0 }] }, "INVALID_INPUT"],
    ["tanpa barang", { lines: [] }, "INVALID_INPUT"],
    [
      "barang dobel",
      { lines: [{ sku: "SPR-MLB-180", quantity: 1 }, { sku: "SPR-MLB-180", quantity: 1 }] },
      "INVALID_INPUT",
    ],
    [
      "diskon di atas 15%",
      { lines: [{ sku: "SPR-MLB-180", quantity: 1 }], offers: [{ sku: "SPR-LTB-160", discountPercent: 16 }] },
      "INVALID_INPUT",
    ],
    [
      "penawaran yang bukan stok lama",
      { lines: [{ sku: "SPR-MLB-180", quantity: 1 }], offers: [{ sku: "SPR-MWB-180", discountPercent: 5 }] },
      "INVALID_INPUT",
    ],
  ])("menolak %s", async (_name, changes, code) => {
    const card = await w.card("Toko Mawar");
    await expect(editOrderCard(w.ctx, card.id, changes, db)).rejects.toMatchObject({ code });
    expect((await w.card("Toko Mawar")).content).toEqual(card.content);
  });
});

describe("menyimpan kartu dari agen", () => {
  it("menghitung ulang angka dan membuang penawaran yang melanggar aturan", async () => {
    const { id, version } = await w.request("Toko Mawar");
    const old = await w.card("Toko Mawar");
    await saveCard(
      w.ctx,
      id,
      version,
      orderContent(
        [["SPR-LTB-180", 2]],
        [
          { sku: "SPR-LTB-180", discountPercent: 10 }, // sudah dipesan
          { sku: "SPR-MWB-180", discountPercent: 10 }, // bukan stok lama
          { sku: "SPR-LTB-160", discountPercent: 40 },
          { sku: "SRB-AWN-50", discountPercent: 5 },
          { sku: "BDC-LTB-160", discountPercent: 15 }, // penawaran ketiga
        ],
      ),
      db,
    );
    expect(await w.card("Toko Mawar")).toMatchObject({
      status: "PENDING",
      content: {
        quote: { subtotal: 400_000, customerDiscountPercent: 6, total: 376_000 },
        offers: [
          { sku: "SPR-LTB-160", discountPercent: 15, daysInStock: 240 },
          { sku: "SRB-AWN-50", discountPercent: 5, daysInStock: 195 },
        ],
      },
    });
    const [previous] = await db.select().from(t.cards).where(eq(t.cards.id, old.id));
    expect(previous.status).toBe("OUTDATED");
    await expect(approveCard(w.ctx, old.id, sales(), {}, db)).rejects.toMatchObject({ code: "CARD_OUTDATED" });
  });

  it("menolak versi lama dan permintaan yang sudah selesai", async () => {
    const { id } = await w.request("Toko Mawar");
    const content = orderContent([["SPR-MLB-180", 1]]);
    await expect(saveCard(w.ctx, id, 1, content, db)).rejects.toMatchObject({ code: "CARD_OUTDATED" });
    const done = await w.request("Toko Cendana");
    await expect(saveCard(w.ctx, done.id, done.version, content, db)).rejects.toMatchObject({ code: "CARD_CLOSED" });
  });
});
