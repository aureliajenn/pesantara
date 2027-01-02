import { and, eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Database } from "@/db/client";
import * as t from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { saveProposedPromotion } from "@/pricing/drafts";
import { getOldStockCandidates } from "@/pricing/old-stock";
import { getActiveOffers } from "@/pricing/offers";
import { createWorkspace, type TestWorkspace } from "./fixtures";
import {
  answerPromotion,
  approvePromotion,
  createPromotion,
  listPromotions,
  previewPromotion,
  rejectPromotion,
  resendPromotion,
  restorePromotion,
  setPromotionConsent,
  updatePromotion,
} from "./promotions";

let db: Database;
let w: TestWorkspace;
const sales = () => w.ctx.salesId;
const offer = (sku: string, discountPercent = 10) => ({ sku, discountPercent });
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);
const invalid = { code: "INVALID_INPUT" };

beforeAll(async () => {
  db = await createTestDb();
}, 60_000);
beforeEach(async () => {
  w = await createWorkspace(db);
});

describe("kandidat stok lama", () => {
  const candidates = async () =>
    new Map((await getOldStockCandidates(w.ctx, undefined, db)).map((shop) => [shop.customerName, shop.items.map(({ sku }) => sku)]));
  const all = ["BDC-LTB-160", "SPR-LTB-160", "SPR-LTB-180", "SRB-AWN-50"];

  it("melewati toko dengan permintaan terbuka", async () => {
    expect([...(await candidates()).keys()].sort()).toEqual(["Toko Cendana", "Toko Kemuning", "Toko Seruni", "Toko Teratai"]);
  });

  it("melewati barang yang sedang diusulkan, gagal dikirim, atau dipromosikan dalam 30 hari", async () => {
    expect((await candidates()).get("Toko Seruni")).toEqual(all);
    expect((await candidates()).get("Toko Cendana")).toEqual(["SPR-LTB-160", "SRB-AWN-50"]);
    expect((await candidates()).get("Toko Teratai")).toEqual(["SPR-LTB-160", "SPR-LTB-180", "SRB-AWN-50"]);
    expect((await candidates()).get("Toko Kemuning")).toEqual(["BDC-LTB-160", "SPR-LTB-160", "SRB-AWN-50"]);
    const { id } = await w.customer("Toko Kemuning");
    await db.update(t.promotions).set({ sentAt: daysAgo(31), validUntil: daysAgo(24) }).where(eq(t.promotions.customerId, id));
    expect((await candidates()).get("Toko Kemuning")).toEqual(all);
  });

  it("melewati toko yang menolak promosi, juga untuk penawaran di balasan", async () => {
    const { id } = await w.customer("Toko Seruni");
    await setPromotionConsent(w.ctx, id, "NO", "Chat", db);
    expect((await candidates()).has("Toko Seruni")).toBe(false);
    expect(await getOldStockCandidates(w.ctx, id, db)).toEqual([]);
  });

  it("menghitung stok lama setelah dikurangi stok terkunci", async () => {
    const [shop] = await getOldStockCandidates(w.ctx, (await w.customer("Toko Mawar")).id, db);
    expect(shop.items.find(({ sku }) => sku === "SRB-AWN-50")).toMatchObject({ oldFreeStock: 20, daysInStock: 195 });
  });

  it("menyimpan usulan agen yang sah saja", async () => {
    const [run] = await db.select().from(t.agentRuns).where(and(eq(t.agentRuns.workspaceId, w.ctx.workspaceId), eq(t.agentRuns.type, "PROMOTION")));
    const propose = async (shop: string, items: ReturnType<typeof offer>[]) =>
      saveProposedPromotion(w.ctx, run.id, { customerId: (await w.customer(shop)).id, items, reason: "Sering membeli" }, db);
    await expect(propose("Toko Mawar", [offer("SPR-LTB-180")])).rejects.toMatchObject(invalid);
    await expect(propose("Toko Cendana", [offer("SPR-LTB-180")])).rejects.toMatchObject(invalid);
    await expect(propose("Toko Seruni", [offer("SPR-MLB-180")])).rejects.toMatchObject(invalid);
    await expect(propose("Toko Seruni", [])).rejects.toMatchObject(invalid);
    await propose("Toko Seruni", [offer("SPR-LTB-160", 90)]);
    const [saved] = (await listPromotions(w.ctx, "TO_APPROVE", db)).filter(({ customerName }) => customerName === "Toko Seruni");
    expect(saved).toMatchObject({ status: "PROPOSED", items: [{ discountPercent: 15 }], blockedReason: null });
    await expect(propose("Toko Seruni", [offer("SPR-LTB-160")])).rejects.toMatchObject(invalid);
  });
});

describe("mengirim promosi", () => {
  it("mengirim persis seperti pratinjau dan memulai 7 hari", async () => {
    const { id: customerId } = await w.customer("Toko Seruni");
    const items = [offer("SPR-LTB-160", 10), offer("SPR-LTB-180", 5)];
    const preview = await previewPromotion(w.ctx, customerId, items, db);
    await createPromotion(w.ctx, sales(), { customerId, items }, db);
    expect((await w.messages("Toko Seruni"))[0]).toMatchObject({ text: preview, sender: "SALES", deliveryStatus: "SENT" });
    expect(preview).toContain("• Sprei Laut Biru Queen, diskon 10%\n• Sprei Laut Biru King, diskon 5%");
    const [promotion] = await w.promotions("Toko Seruni");
    expect(promotion).toMatchObject({ source: "SALES", status: "SENT", approvedBy: sales() });
    expect(promotion.validUntil!.getTime() - promotion.sentAt!.getTime()).toBe(7 * 86_400_000);
  });

  it("menolak isi yang melanggar aturan", async () => {
    const { id: customerId } = await w.customer("Toko Seruni");
    const create = (items: ReturnType<typeof offer>[]) => createPromotion(w.ctx, sales(), { customerId, items }, db);
    await expect(create([offer("SPR-LTB-160", 16)])).rejects.toMatchObject(invalid);
    await expect(create([offer("SPR-LTB-160", -1)])).rejects.toMatchObject(invalid);
    await expect(create([])).rejects.toMatchObject(invalid);
    await expect(create([offer("SPR-LTB-160"), offer("SPR-LTB-160")])).rejects.toMatchObject(invalid);
    await expect(
      create(["SPR-LTB-160", "SPR-LTB-180", "BDC-LTB-160", "SRB-AWN-50", "SPR-MLB-180", "SPR-MLB-160"].map((sku) => offer(sku))),
    ).rejects.toMatchObject(invalid);
    await expect(create([offer("BDC-SNJ-160")])).rejects.toMatchObject({ code: "STOCK_CHANGED" });
    await create([offer("SPR-LTB-160")]);
    await expect(create([offer("SPR-LTB-160", 5)])).rejects.toMatchObject(invalid);
    expect(await w.promotions("Toko Seruni")).toHaveLength(1);
    await setPromotionConsent(w.ctx, customerId, "NO", "Chat", db);
    await expect(create([offer("SPR-LTB-180")])).rejects.toMatchObject(invalid);
  });

  it("mengubah, menyetujui, menolak, dan mengembalikan usulan", async () => {
    const [proposal] = await w.promotions("Toko Cendana");
    await updatePromotion(w.ctx, proposal.id, sales(), [offer("SPR-LTB-160", 5)], db);
    await expect(rejectPromotion(w.ctx, proposal.id, sales(), " ", db)).rejects.toMatchObject(invalid);
    await rejectPromotion(w.ctx, proposal.id, sales(), "Belum perlu", db);
    await expect(approvePromotion(w.ctx, proposal.id, sales(), db)).rejects.toMatchObject(invalid);
    await restorePromotion(w.ctx, proposal.id, sales(), db);
    await approvePromotion(w.ctx, proposal.id, sales(), db);
    await expect(approvePromotion(w.ctx, proposal.id, sales(), db)).rejects.toMatchObject(invalid);
    expect((await w.promotions("Toko Cendana"))[0]).toMatchObject({ status: "SENT", rejectReason: null });
    expect((await w.messages("Toko Cendana"))[0].text).toContain("Sprei Laut Biru Queen diskon 5%");
  });

  it("mengirim ulang dengan pesan yang sama", async () => {
    const before = (await w.messages("Toko Teratai")).length;
    const [failed] = await w.promotions("Toko Teratai");
    await resendPromotion(w.ctx, failed.id, sales(), db);
    expect((await w.promotions("Toko Teratai"))[0]).toMatchObject({ status: "SENT", messageId: failed.messageId });
    expect(await w.messages("Toko Teratai")).toHaveLength(before);
    await expect(resendPromotion(w.ctx, failed.id, sales(), db)).rejects.toMatchObject(invalid);
  });
});

describe("jawaban pelanggan", () => {
  it("menerima atau menolak satu kali, hanya dari toko penerimanya", async () => {
    const { id } = await w.customer("Toko Cempaka");
    const [sent] = await w.promotions("Toko Cempaka");
    const other = await w.customer("Toko Mawar");
    await expect(answerPromotion(w.ctx, sent.id, other.id, "YES", db)).rejects.toMatchObject({ code: "NOT_FOUND" });
    await answerPromotion(w.ctx, sent.id, id, "YES", db);
    expect(await getActiveOffers(w.ctx, id, db)).toHaveLength(1);
    await expect(answerPromotion(w.ctx, sent.id, id, "NO", db)).rejects.toMatchObject(invalid);
  });

  it("menutup penawaran terbuka saat toko berhenti menerima promosi (F03 kasus 5)", async () => {
    const { id } = await w.customer("Toko Cempaka");
    await setPromotionConsent(w.ctx, id, "NO", "Chat", db);
    expect(await getActiveOffers(w.ctx, id, db)).toEqual([]);
    expect(await w.customer("Toko Cempaka")).toMatchObject({ promoConsent: "NO", consentSource: "Chat" });
    expect((await w.promotions("Toko Cempaka"))[0]).toMatchObject({ status: "DECLINED" });
  });

  it("menampilkan promosi yang lewat waktu sebagai kedaluwarsa", async () => {
    await db.update(t.promotions).set({ validUntil: daysAgo(1) }).where(eq(t.promotions.status, "SENT"));
    const groups = await Promise.all(
      (["TO_APPROVE", "WAITING", "ACCEPTED", "DONE"] as const).map(async (group) => (await listPromotions(w.ctx, group, db)).length),
    );
    expect(groups).toEqual([3, 1, 1, 4]);
  });
});
