import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  approveChange,
  approveOrder,
  changeOrder,
  changeShipping,
  getConversation,
  previewOrderEdit,
  receiveCustomerMessage,
  saveOrderEdit,
  sendOwnReply,
} from "./chats";
import { findOrder } from "./orders";
import { getItem } from "./stock";

const SKU = "SPR-LTB-160";
let shop = { id: "", name: "Toko Uji" };
let count = 0;

async function send(text: string) {
  await receiveCustomerMessage(shop, `m-${(count += 1)}`, text);
  vi.advanceTimersByTime(7000);
  return (await getConversation(shop.id))!;
}

async function placeOrder(quantity: number) {
  const { orderCard } = await send(`sprei laut biru queen ${quantity}`);
  await approveOrder(shop.id, orderCard!.revision, false);
  const { outcomes } = (await getConversation(shop.id))!;
  const outcome = outcomes.at(-1)!;
  return outcome.status === "APPROVED" ? outcome.orderNumber : "";
}

beforeEach(() => {
  vi.useFakeTimers();
  shop = { id: `uji-${(count += 1)}`, name: "Toko Uji" };
});

afterEach(() => {
  vi.useRealTimers();
});

describe("ubah draf lalu langsung setujui", () => {
  it("menyetujui isi yang tampil di pratinjau, bukan draf lama", async () => {
    const { orderCard } = await send("sprei laut biru queen 3");
    const [line] = orderCard!.lines;
    const edit = { lines: [{ id: line.id, sku: SKU, quantity: 2 }], offers: [], note: "Kirim besok" };
    const preview = await previewOrderEdit(shop.id, edit);
    expect(await saveOrderEdit(shop.id, edit)).toBe(true);
    expect(await approveOrder(shop.id, orderCard!.revision, false)).toBe(false);
    expect(await approveOrder(shop.id, preview!.revision, false)).toBe(true);
    const outcome = (await getConversation(shop.id))!.outcomes.at(-1)!;
    expect(outcome.status === "APPROVED" && outcome.lines[0].quantity).toBe(2);
  });
});

describe("permintaan untuk pesanan yang sudah disetujui", () => {
  it("batal: melepas stok hanya setelah disetujui, tanpa mengirim pesan", async () => {
    const before = getItem(SKU).freeStock;
    const orderNumber = await placeOrder(3);
    const { changeCard, orderCard, messages } = await send(`${orderNumber} batal ya`);
    expect(changeCard?.type).toBe("CANCEL");
    expect(orderCard).toBeNull();
    expect(getItem(SKU).freeStock).toBe(before - 3);

    expect(await approveChange(shop.id, "lama", "Batal")).toBe(false);
    expect(await approveChange(shop.id, changeCard!.revision, "Batal")).toBe(true);
    expect(await approveChange(shop.id, changeCard!.revision, "Batal")).toBe(false);
    expect(getItem(SKU).freeStock).toBe(before);
    expect(findOrder(orderNumber)).toMatchObject({
      shippingStatus: "CANCELLED",
      cancelReason: "Batal",
    });
    const after = (await getConversation(shop.id))!;
    expect(after.messages).toHaveLength(messages.length);
    expect(after.orderReply?.body).toContain(`${orderNumber} kami batalkan`);
  });

  it("ubah: menyesuaikan stok dan total", async () => {
    const before = getItem(SKU).freeStock;
    const orderNumber = await placeOrder(3);
    const { changeCard } = await send("pesanan tadi jadi 2 aja ya");
    expect(await approveChange(shop.id, changeCard!.revision, "-")).toBe(true);
    expect(findOrder(orderNumber)?.lines[0].quantity).toBe(2);
    expect(getItem(SKU).freeStock).toBe(before - 2);
  });

  it("ubah: tidak bisa disetujui kalau stok kurang", async () => {
    await placeOrder(3);
    const { changeCard } = await send("pesanan tadi jadi 9000");
    expect(changeCard?.blockedReason).toContain("dibutuhkan 9000");
    expect(await approveChange(shop.id, changeCard!.revision, "-")).toBe(false);
  });

  it("tidak bisa disetujui kalau sudah dikirim selama kartu terbuka", async () => {
    const orderNumber = await placeOrder(1);
    const { changeCard } = await send("pesanan tadi batal");
    await changeShipping(orderNumber, "SHIPPED");
    expect(await approveChange(shop.id, changeCard!.revision, "Batal")).toBe(false);
    const { changeCard: now } = (await getConversation(shop.id))!;
    expect(now?.blockedReason).toContain("sudah dikirim");
  });

  it("sudah dikirim: diserahkan ke sales", async () => {
    const orderNumber = await placeOrder(1);
    await changeShipping(orderNumber, "SHIPPED");
    const { manualReason } = await send("pesanan tadi batal ya");
    expect(manualReason).toContain("sudah dikirim");
  });

  it("tidak hilang karena pesan atau balasan berikutnya", async () => {
    await placeOrder(1);
    await send("pesanan tadi batal ya");
    await sendOwnReply(shop.id, `m-${(count += 1)}`, "Sebentar ya Kak");
    expect((await send("makasih kak")).changeCard?.type).toBe("CANCEL");
    const { manualReason } = await send("sama pesan bedcover senja king 2");
    expect(manualReason).toContain("pesanan lain");
  });
});

describe("batal memesan", () => {
  it("menutup draf, dan draf kembali kalau pelanggan jadi pesan", async () => {
    await send("sprei laut biru queen 3");
    expect((await send("gak jadi kak")).changeCard?.type).toBe("WITHDRAW");
    expect((await send("makasih kak")).changeCard?.type).toBe("WITHDRAW");
    expect((await send("eh jadi deh")).orderCard?.lines[0].quantity).toBe(3);

    const { changeCard } = await send("batal aja");
    expect(await approveChange(shop.id, changeCard!.revision, "-")).toBe(true);
    const { outcomes, orderCard, status } = (await getConversation(shop.id))!;
    expect(status).toBe("REJECTED");
    expect(orderCard).toBeNull();
    expect(outcomes.at(-1)?.lines).toEqual([{ itemName: "Sprei Laut Biru Queen", quantity: 3 }]);
  });
});

describe("belum pasti pesan", () => {
  it("baru menjadi draf setelah pelanggan memastikan", async () => {
    const { questionCard, orderCard } = await send("kayaknya mau sprei laut biru queen 2");
    expect(orderCard).toBeNull();
    expect(questionCard?.doubt?.facts.map(({ label }) => label)).toContain("Perkiraan total");
    expect((await send("jadi ya kak, kirim")).orderCard?.lines[0].quantity).toBe(2);
  });
});

describe("perlindungan data", () => {
  it("balasan yang dikirim ulang tidak menutup pertanyaan baru", async () => {
    await send("Melati biru king ada kak?");
    await sendOwnReply(shop.id, "balasan", "Ada, Kak.");
    expect((await send("Mawar biru king ada kak?")).status).toBe("WAITING_APPROVAL");
    await sendOwnReply(shop.id, "balasan", "Ada, Kak.");
    expect((await getConversation(shop.id))?.status).toBe("WAITING_APPROVAL");
  });

  it("pesanan tidak berubah kalau totalnya berbeda dari yang dilihat sales", async () => {
    const orderNumber = await placeOrder(3);
    const { total } = findOrder(orderNumber)!;
    expect(await changeOrder(orderNumber, [{ sku: SKU, quantity: 2 }], total, false)).toBe(false);
    expect(findOrder(orderNumber)?.lines[0].quantity).toBe(3);
  });
});
