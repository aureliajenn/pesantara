import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  approveOrder,
  getConversation,
  receiveCustomerMessage,
  sendOrderReply,
} from "./chats";
import { changeConsent } from "./customers";

async function send(id: string, name: string, text: string) {
  await receiveCustomerMessage({ id, name }, crypto.randomUUID(), text);
  vi.advanceTimersByTime(7000);
  return (await getConversation(id))!;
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
