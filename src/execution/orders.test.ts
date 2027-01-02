import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Database } from "@/db/client";
import { createTestDb } from "@/db/test-db";
import { countStock } from "@/pricing/batches";
import { saveCard } from "@/pricing/drafts";
import { getOrderWithLines } from "@/pricing/order-change";
import { approveCard } from "./cards";
import { createWorkspace, orderContent, type TestWorkspace } from "./fixtures";
import { recordDelivery } from "./messages";
import { changeSalesOrder, previewOrderChange, setDeliveryStatus } from "./orders";
import { getOrderReplyDraft, sendOrderReply } from "./replies";

let db: Database;
let w: TestWorkspace;
const sales = () => w.ctx.salesId;

beforeAll(async () => {
  db = await createTestDb();
}, 60_000);
beforeEach(async () => {
  w = await createWorkspace(db);
});

async function approve(shop: string) {
  const result = await approveCard(w.ctx, (await w.card(shop)).id, sales(), {}, db);
  if (result.type !== "ORDER") throw new Error("Bukan pesanan");
  return result;
}

describe("mengubah dan membatalkan pesanan", () => {
  it("menyesuaikan stok terkunci dan tetap memakai harga lama", async () => {
    const { orderId } = await approve("Toko Mawar");
    const lines = [
      { sku: "SPR-MLB-180", quantity: 25 }, // 5 bebas ditambah 20 milik pesanan ini
      { sku: "SPR-LTB-160", quantity: 2 },
    ];
    const preview = await previewOrderChange(w.ctx, orderId, lines, db);
    expect(preview).toMatchObject({ subtotal: 5_360_000, total: 5_038_400 });
    await changeSalesOrder(w.ctx, orderId, sales(), { action: "UPDATE", lines, expectedTotal: preview.total }, db);
    expect(await w.item("SPR-MLB-180")).toMatchObject({ locked: 40, freeStock: 0 });
    expect(await w.item("BDC-SNJ-180")).toMatchObject({ locked: 5 });
    expect(await w.item("SPR-LTB-160")).toMatchObject({ locked: 2 });
    expect(await w.order("SO-0008")).toMatchObject({ total: 5_038_400 });
  });

  it("menolak perubahan yang melebihi stok tanpa mengubah apa pun", async () => {
    const { orderId } = await approve("Toko Mawar");
    const before = await getOrderWithLines(w.ctx, orderId, db);
    const change = { action: "UPDATE" as const, lines: [{ sku: "SPR-MLB-180", quantity: 26 }] };
    await expect(changeSalesOrder(w.ctx, orderId, sales(), change, db)).rejects.toMatchObject({ code: "STOCK_CHANGED" });
    expect(await getOrderWithLines(w.ctx, orderId, db)).toEqual(before);
    expect((await w.item("SPR-MLB-180")).locked).toBe(35);
  });

  it("melepas stok saat dibatalkan dan mewajibkan alasan (F04 kasus 6)", async () => {
    const { orderId } = await approve("Toko Mawar");
    await expect(
      changeSalesOrder(w.ctx, orderId, sales(), { action: "CANCEL", reason: "" }, db),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    const cancel = { action: "CANCEL" as const, reason: "Diminta pelanggan" };
    await changeSalesOrder(w.ctx, orderId, sales(), cancel, db);
    expect((await w.item("SPR-MLB-180")).locked).toBe(15);
    expect(await w.order("SO-0008")).toMatchObject({ deliveryStatus: "CANCELLED", cancelReason: "Diminta pelanggan" });
    await expect(changeSalesOrder(w.ctx, orderId, sales(), cancel, db)).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect((await w.item("SPR-MLB-180")).locked).toBe(15);
  });

  it("menjalankan perubahan yang diminta lewat chat", async () => {
    const { orderId } = await approve("Toko Mawar");
    const request = await w.newRequest("Toko Mawar");
    const order = orderContent([["SPR-MLB-180", 10]]);
    if (order.type !== "ORDER") throw new Error();
    const cardId = await saveCard(w.ctx, request.id, 1, { type: "ORDER_CHANGE", orderId, action: "UPDATE", quote: order.quote }, db);
    expect(await w.card("Toko Mawar")).toMatchObject({ content: { quote: { total: 1_880_000 } } });
    const result = await approveCard(w.ctx, cardId, sales(), {}, db);
    expect(result).toMatchObject({
      type: "ORDER_CHANGE",
      replyText: "Baik Kak, pesanan SO-0008 kami ubah menjadi 10 × Sprei Melati Biru King. Totalnya Rp1.880.000.",
    });
    expect((await w.item("SPR-MLB-180")).locked).toBe(25);

    const next = await w.newRequest("Toko Mawar");
    const cancelId = await saveCard(w.ctx, next.id, 1, { type: "ORDER_CHANGE", orderId, action: "CANCEL" }, db);
    await expect(approveCard(w.ctx, cancelId, sales(), {}, db)).rejects.toMatchObject({ code: "INVALID_INPUT" });
    await approveCard(w.ctx, cancelId, sales(), { reason: "Diminta pelanggan" }, db);
    expect(await w.order("SO-0008")).toMatchObject({ deliveryStatus: "CANCELLED" });
    expect((await w.item("SPR-MLB-180")).locked).toBe(15);
  });
});

describe("pengiriman", () => {
  it("mengurangi stok terkunci dan stok gudang dari batch tertua", async () => {
    const { id, version } = await w.request("Toko Mawar");
    await saveCard(w.ctx, id, version, orderContent([["SRB-AWN-50", 30]]), db);
    const { orderId } = await approve("Toko Mawar");
    const before = await w.item("SRB-AWN-50");
    expect(before).toMatchObject({ onHand: 60, locked: 30, oldFreeStock: 0 });

    await setDeliveryStatus(w.ctx, orderId, sales(), "SHIPPED", db);
    const shipped = await w.item("SRB-AWN-50");
    expect(shipped).toMatchObject({ onHand: 30, locked: 0, daysInStock: 30 });
    expect(shipped.batches.map(({ quantity }) => quantity)).toEqual([30]);

    await setDeliveryStatus(w.ctx, orderId, sales(), "PREPARING", db);
    const returned = await w.item("SRB-AWN-50");
    expect(returned).toMatchObject({ onHand: 60, locked: 30, daysInStock: 195 });
    expect(countStock(returned.batches)).toBe(60);

    await setDeliveryStatus(w.ctx, orderId, sales(), "SHIPPED", db);
    await setDeliveryStatus(w.ctx, orderId, sales(), "RECEIVED", db);
    expect(await w.item("SRB-AWN-50")).toMatchObject({ onHand: 30, locked: 0 });
  });

  it("menolak lompatan status dan perubahan setelah dikirim", async () => {
    const order = await w.order("SO-0007");
    for (const status of ["SHIPPED"] as const) {
      await expect(setDeliveryStatus(w.ctx, order.id, sales(), status, db)).rejects.toMatchObject({ code: "INVALID_INPUT" });
    }
    const preparing = await w.order("SO-0001");
    await expect(setDeliveryStatus(w.ctx, preparing.id, sales(), "RECEIVED", db)).rejects.toMatchObject({ code: "INVALID_INPUT" });
    await expect(
      changeSalesOrder(w.ctx, order.id, sales(), { action: "CANCEL", reason: "x" }, db),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    const request = await w.newRequest("Toko Cendana");
    await expect(
      saveCard(w.ctx, request.id, 1, { type: "ORDER_CHANGE", orderId: order.id, action: "CANCEL" }, db),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
  });
});

describe("balasan pesanan", () => {
  it("menulis rincian dari pesanan yang disetujui", async () => {
    const { reply } = await approve("Toko Mawar");
    expect(reply.text).toBe(
      [
        "Baik, pesanannya kami siapkan ya. Ini rinciannya:",
        "",
        "10 × Bedcover Senja King, Rp3.500.000",
        "20 × Sprei Melati Biru King, Rp4.000.000",
        "Potongan Toko Mawar 6%, −Rp450.000",
        "Total Rp7.050.000",
      ].join("\n"),
    );
    expect(reply.offers).toMatchObject([{ sku: "SPR-LTB-160", discountPercent: 10 }]);
  });

  it("memulai masa berlaku hanya untuk penawaran yang terkirim", async () => {
    const { orderId, reply } = await approve("Toko Mawar");
    await sendOrderReply(w.ctx, orderId, sales(), reply.text, reply.offers, undefined, db);
    const offer = (await w.promotions("Toko Mawar")).find(({ source }) => source === "ORDER_REPLY")!;
    expect(offer).toMatchObject({ status: "SENT", deliveryStatus: "SENT" });
    expect(offer.validUntil!.getTime() - offer.sentAt!.getTime()).toBe(7 * 86_400_000);
    expect((await w.messages("Toko Mawar"))[0].text).toContain("Ada juga Sprei Laut Biru Queen dengan diskon 10%");

    const request = await w.newRequest("Toko Mawar");
    await saveCard(w.ctx, request.id, 1, orderContent([["SPR-LTB-160", 5]]), db);
    expect(await w.card("Toko Mawar")).toMatchObject({ content: { quote: { subtotal: 810_000, total: 761_400 } } });
  });

  it("tidak menyimpan penawaran yang dihapus sales (F03 kasus 4)", async () => {
    const { orderId } = await approve("Toko Mawar");
    await sendOrderReply(w.ctx, orderId, sales(), "Siap Kak", [], undefined, db);
    expect((await w.promotions("Toko Mawar")).filter(({ source }) => source === "ORDER_REPLY")).toEqual([]);
    const draft = await getOrderReplyDraft(w.ctx, orderId, db);
    expect(draft.offers).toHaveLength(1);
  });

  it("menunda masa berlaku sampai kirim ulang berhasil, tanpa pesanan kedua (F04 kasus 5)", async () => {
    const request = await w.newRequest("Toko Seruni", "WHATSAPP");
    const content = orderContent([["SPR-MLB-160", 2]], [{ sku: "SPR-LTB-160", discountPercent: 10 }]);
    await saveCard(w.ctx, request.id, 1, content, db);
    const { orderId, reply } = await approve("Toko Seruni");
    const { messageId } = await sendOrderReply(w.ctx, orderId, sales(), reply.text, reply.offers, undefined, db);
    const offer = async () => (await w.promotions("Toko Seruni"))[0];
    expect(await offer()).toMatchObject({ status: "SENT", deliveryStatus: "PENDING", validUntil: null });

    await recordDelivery(w.ctx, messageId, "FAILED", db);
    expect(await offer()).toMatchObject({ status: "SEND_FAILED", validUntil: null });
    await recordDelivery(w.ctx, messageId, "SENT", db);
    const sent = await offer();
    expect(sent).toMatchObject({ status: "SENT", deliveryStatus: "SENT" });
    await recordDelivery(w.ctx, messageId, "READ", db);
    await recordDelivery(w.ctx, messageId, "SENT", db);
    expect(await offer()).toMatchObject({ deliveryStatus: "READ", validUntil: sent.validUntil });
    expect(await w.order("SO-0009")).toBeUndefined();
  });

  it("tidak mengirim dua kali untuk tombol yang ditekan dua kali", async () => {
    const { orderId, reply } = await approve("Toko Mawar");
    const messageId = crypto.randomUUID();
    await sendOrderReply(w.ctx, orderId, sales(), reply.text, reply.offers, messageId, db);
    await sendOrderReply(w.ctx, orderId, sales(), reply.text, reply.offers, messageId, db);
    expect((await w.messages("Toko Mawar")).filter(({ id }) => id === messageId)).toHaveLength(1);
    await expect(
      sendOrderReply(w.ctx, orderId, sales(), "lagi", reply.offers, undefined, db),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect((await w.promotions("Toko Mawar")).filter(({ source }) => source === "ORDER_REPLY")).toHaveLength(1);
  });
});
