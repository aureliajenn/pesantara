import { describe, expect, it } from "vitest";
import type { Order, ShippingStatus } from "@/lib/types";
import { readChangeRequest } from "./read-change";

const LAUT = { sku: "SPR-LTB-160", itemName: "Sprei Laut Biru Queen", quantity: 10 };
const SENJA = { sku: "BDC-SNJ-180", itemName: "Bedcover Senja King", quantity: 4 };

function order(orderNumber: string, shippingStatus: ShippingStatus, lines = [LAUT]) {
  return { orderNumber, shippingStatus, lines } as Order;
}

const PREPARING = [order("SO-0008", "PREPARING"), order("SO-0007", "SHIPPED")];
const TWO_LINES = [order("SO-0008", "PREPARING", [LAUT, SENJA])];

describe("minta batal", () => {
  it("memakai nomor pesanan, atau pesanan terakhir", () => {
    const cancel = { type: "CANCEL", orderNumber: "SO-0008" };
    expect(readChangeRequest("SO-0008 batal ya", PREPARING, null)).toEqual(cancel);
    expect(readChangeRequest("Pesanan yang kemarin batal ya kak", PREPARING, null)).toEqual(cancel);
  });

  it("menyerahkan pesanan yang sudah dikirim ke sales", () => {
    expect(readChangeRequest("so 7 batal", PREPARING, null)).toMatchObject({
      type: "MANUAL",
      reason: expect.stringContaining("SO-0007, tetapi pesanannya sudah dikirim"),
    });
    expect(readChangeRequest("SO-0099 batal", PREPARING, null)).toMatchObject({ type: "MANUAL" });
  });

  it("hanya mengeluarkan barang yang disebut", () => {
    expect(readChangeRequest("SO-0008 bedcovernya batal", TWO_LINES, null)).toEqual({
      type: "CHANGE",
      orderNumber: "SO-0008",
      lines: [{ sku: LAUT.sku, quantity: 10 }],
    });
  });

  it("menutup draf yang belum disetujui", () => {
    expect(readChangeRequest("gak jadi kak", PREPARING, "DRAFT")).toEqual({ type: "WITHDRAW" });
    expect(readChangeRequest("gak jadi kak", PREPARING, "OTHER")).toEqual({ type: "WITHDRAW" });
    expect(readChangeRequest("SO-0008 batal", PREPARING, "DRAFT")).toMatchObject({ type: "MANUAL" });
  });

  it("bukan permintaan kalau pelanggan tidak jadi batal", () => {
    expect(readChangeRequest("pesanan kemarin jangan dibatalkan", PREPARING, null)).toBeNull();
  });
});

describe("minta ubah", () => {
  function lines(text: string, orders = PREPARING) {
    const request = readChangeRequest(text, orders, null);
    return request?.type === "CHANGE"
      ? request.lines.map(({ quantity }) => quantity)
      : request?.type;
  }

  it("membaca jumlah baru, tambahan, dan pengurangan", () => {
    expect(lines("Pesanan kemarin jadi 8 aja ya")).toEqual([8]);
    expect(lines("SO-0008 dari 10 jadi 5")).toEqual([5]);
    expect(lines("pesanan tadi tambah 5")).toEqual([15]);
    expect(lines("pesanan tadi dikurangi 4")).toEqual([6]);
    expect(lines("pesanan tadi dikurangi 10")).toBe("CANCEL");
  });

  it("mencocokkan barang yang disebut", () => {
    expect(lines("SO-0008 laut biru jadi 8, bedcover jadi 3", TWO_LINES)).toEqual([8, 3]);
    expect(lines("pesanan tadi tambah sprei mawar biru king 2")).toEqual([10, 2]);
  });

  it("tidak menebak barang yang belum jelas", () => {
    expect(lines("pesanan kemarin jadi 8", TWO_LINES)).toBe("MANUAL");
    expect(lines("pesanan kemarin tambah gorden 5")).toBe("MANUAL");
    expect(lines("pesanan kemarin jadi -3")).toBe("MANUAL");
  });

  it("tidak menganggap pesanan baru sebagai perubahan", () => {
    expect(readChangeRequest("sprei laut biru queen 10", PREPARING, null)).toBeNull();
    expect(readChangeRequest("order sprei laut biru queen 10 tambah bedcover senja king 5", PREPARING, null)).toBeNull();
  });
});
