import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  approveOrder,
  cancelOrder,
  getConversation,
  getOrders,
  receiveCustomerMessage,
  sendOrderReply,
} from "./chats";
import { changeConsent } from "./customers";
import {
  createPromotion,
  getPromotions,
  searchPromotions,
  sendPromotion,
} from "./promotion-flow";
import { changeItem, getItem } from "./stock";

async function send(id: string, name: string, text: string, promotionId?: string) {
  await receiveCustomerMessage({ id, name }, crypto.randomUUID(), text, promotionId);
  vi.advanceTimersByTime(7000);
  return (await getConversation(id))!;
}

async function findPromotion(id: string) {
  return (await getPromotions()).promotions.find((promotion) => promotion.id === id)!;
}

beforeEach(() => {
  vi.useFakeTimers();
  for (const key of Object.keys(globalThis)) {
    if (key.startsWith("mock")) Reflect.deleteProperty(globalThis, key);
  }
});

afterEach(() => {
  vi.useRealTimers();
});

describe("toko yang menolak promosi", () => {
  async function approveMawar() {
    const { orderCard } = (await getConversation("mawar"))!;
    await approveOrder("mawar", orderCard!.revision, false);
    const { orderReply } = (await getConversation("mawar"))!;
    expect(orderReply?.offers).toHaveLength(1);
    return orderReply!.offers.map(({ sku }) => sku);
  }

  it.each([
    ["lewat chat", () => send("mawar", "Toko Mawar", "stop promosi ya")],
    ["lewat sales", () => changeConsent("mawar", false)],
  ])("tidak lagi mendapat tawaran di balasan pesanan: %s", async (_, stop) => {
    const offerSkus = await approveMawar();
    await stop();
    expect((await getConversation("mawar"))?.orderReply?.offers).toEqual([]);

    // A page that is still open can send the old offers.
    await sendOrderReply("mawar", "balasan", "Baik, Kak.", offerSkus);
    expect((await getConversation("mawar"))?.messages.at(-1)?.text).toBe("Baik, Kak.");
  });
});

describe("promosi", () => {
  it("yang gagal dikirim tidak bisa dikirim ulang kalau stoknya habis", async () => {
    const failed = (await getPromotions()).promotions.find(
      ({ status }) => status === "SEND_FAILED",
    )!;
    const { sku } = failed.items[0];
    const { price, onHand } = getItem(sku);
    expect(changeItem(sku, 0, price, { onHand, price })).toBe("SAVED");
    expect((await findPromotion(failed.id)).blockedReason).toBe("OUT_OF_STOCK");
    expect(await sendPromotion(failed.id, failed.message)).toBe(false);
  });

  it("tanpa diskon juga menjadi Dipakai", async () => {
    const id = (await createPromotion("seruni", [{ sku: "SPR-MLB-180", discountPercent: 0 }]))!;
    await sendPromotion(id, (await findPromotion(id)).message);
    const { orderCard } = await send("seruni", "Toko Seruni", "Mau 5", id);
    expect(await approveOrder("seruni", orderCard!.revision, false)).toBe(true);
    expect((await findPromotion(id)).status).toBe("USED");
  });

  it("tidak diusulkan dari pesanan yang dibatalkan", async () => {
    const { orderCard } = await send("baru", "Toko Baru", "pesan sprei melati biru king 5");
    await approveOrder("baru", orderCard!.revision, false);
    const order = (await getOrders()).orders.find(({ customerId }) => customerId === "baru")!;
    await cancelOrder(order.orderNumber, "Batal", false);

    await getPromotions();
    await searchPromotions();
    vi.advanceTimersByTime(7000);
    const { promotions, search } = await getPromotions();
    expect(search.foundCount).toBeGreaterThan(0);
    expect(promotions.some(({ customerId }) => customerId === "baru")).toBe(false);
  });
});
