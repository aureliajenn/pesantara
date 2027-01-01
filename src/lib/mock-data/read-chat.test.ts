import { beforeEach, describe, expect, it } from "vitest";
import { getOrderLines } from "./order-cards";
import { getQuestionCard } from "./question-cards";
import { readAmount, readInvalidAmount } from "./read-amount";
import {
  askWhetherToOrder,
  getDoubtfulItems,
  isDoubtful,
  readFollowUp,
  readNewRequest,
} from "./read-chat";

const SHOP = "toko-uji";

function lines() {
  return getOrderLines(SHOP).map(({ sku, requested }) => [sku, requested]);
}

beforeEach(() => {
  readNewRequest(SHOP, "halo", undefined);
});

describe("jumlah", () => {
  it("tidak tertukar dengan ukuran atau nomor pesanan", () => {
    expect(readAmount("SO-0007 sprei king 180x200 8")).toBe(8);
    expect(readAmount("SO-0007 batal")).toBeUndefined();
    expect(readAmount("queen - 5")).toBe(5);
  });

  it("nol atau minus tidak bisa dipakai", () => {
    expect(readAmount("queen -3")).toBeUndefined();
    expect(readInvalidAmount("queen -3")).toBe("−3");
    expect(readInvalidAmount("queen 0")).toBe("0");
  });

  it("yang tidak bisa dipakai ditanyakan lagi", () => {
    expect(readNewRequest(SHOP, "sprei laut biru queen -3", undefined)).toBe("ORDER");
    expect(getQuestionCard(SHOP)?.unclear).toEqual([
      "Sprei Laut Biru Queen: jumlah −3 tidak bisa dipakai.",
    ]);
    readFollowUp(SHOP, "5 kak", undefined);
    expect(lines()).toEqual([["SPR-LTB-160", 5]]);
  });

  it("minus pada draf yang terbuka juga ditanyakan", () => {
    readNewRequest(SHOP, "sprei laut biru queen 10", undefined);
    readFollowUp(SHOP, "jadi -3 ya", undefined);
    expect(getQuestionCard(SHOP)?.unclear[0]).toContain("−3");
  });
});

describe("barang yang tidak dijual", () => {
  it("disebut di pertanyaan", () => {
    readNewRequest(SHOP, "pesan gorden merah 5", undefined);
    expect(getQuestionCard(SHOP)).toEqual({
      unclear: ["“gorden merah” tidak ada di katalog."],
      question: "Maaf Kak, kami tidak menjual gorden merah. Ada barang lain yang dibutuhkan?",
    });
    readFollowUp(SHOP, "sprei laut biru queen 5", undefined);
    expect(lines()).toEqual([["SPR-LTB-160", 5]]);
  });

  it("tidak menghapus barang lain yang sudah jelas", () => {
    readNewRequest(SHOP, "sprei laut biru queen 10 sama gorden 5", undefined);
    expect(getQuestionCard(SHOP)?.unclear).toEqual(["“gorden” tidak ada di katalog."]);
    readFollowUp(SHOP, "ya udah spreinya aja", undefined);
    expect(lines()).toEqual([["SPR-LTB-160", 10]]);
  });

  it("tidak mengubah jumlah barang di draf", () => {
    readNewRequest(SHOP, "sprei laut biru queen 10", undefined);
    readFollowUp(SHOP, "tambah gorden 5", undefined);
    expect(getQuestionCard(SHOP)?.unclear).toEqual(["“gorden” tidak ada di katalog."]);
  });

  it("berbeda dengan barang yang belum jelas", () => {
    readNewRequest(SHOP, "sprei polos abu king 5", undefined);
    expect(getQuestionCard(SHOP)?.unclear).toEqual(["“sprei polos abu” tidak ada di katalog."]);
    readNewRequest(SHOP, "sprei biru king 5", undefined);
    expect(getQuestionCard(SHOP)?.unclear).toEqual(["Barang, ukuran, atau jumlah belum jelas."]);
  });
});

describe("belum pasti pesan", () => {
  function receiveDoubt(text: string) {
    readNewRequest(SHOP, text, undefined);
    expect(isDoubtful(text)).toBe(true);
    askWhetherToOrder(SHOP);
    expect(lines()).toEqual([]);
  }

  it("menunggu pelanggan memastikan", () => {
    receiveDoubt("Kayaknya mau sprei laut biru queen 10, nanti aku kabarin ya");
    readFollowUp(SHOP, "makasih kak", undefined);
    expect(getDoubtfulItems(SHOP)).toHaveLength(1);
    readFollowUp(SHOP, "Jadi ya Kak, nanti sore kirim", undefined);
    expect(lines()).toEqual([["SPR-LTB-160", 10]]);
  });

  it("memakai jumlah baru dari pelanggan", () => {
    receiveDoubt("mungkin sprei laut biru queen 10");
    readFollowUp(SHOP, "jadi, 5 aja", undefined);
    expect(lines()).toEqual([["SPR-LTB-160", 5]]);
  });

  it("menanyakan jumlah yang belum disebut setelah pelanggan pasti", () => {
    receiveDoubt("kayaknya mau sprei laut biru queen");
    readFollowUp(SHOP, "iya jadi", undefined);
    expect(getDoubtfulItems(SHOP)).toBeUndefined();
    expect(getQuestionCard(SHOP)?.unclear[0]).toContain("jumlah belum disebut");
  });

  it("tidak membuat pesanan kalau pelanggan menolak", () => {
    receiveDoubt("mungkin sprei laut biru queen 10");
    expect(readFollowUp(SHOP, "nggak dulu ya", undefined)).toBe("QUESTION");
    expect(lines()).toEqual([]);
  });
});
