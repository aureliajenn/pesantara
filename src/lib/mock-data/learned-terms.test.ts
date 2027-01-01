import { beforeEach, describe, expect, it } from "vitest";
import { getTerms, listShopTerms, removeTerm, saveTerm, termFrom } from "./learned-terms";
import { readItem } from "./read-chat";

const BUNGA = { term: "Bunga  Biru", productName: "Sprei Melati Biru" };

beforeEach(() => {
  for (const { id } of getTerms()) removeTerm(id);
});

describe("istilah toko", () => {
  it("dipakai untuk pesanan berikutnya tanpa bertanya", () => {
    saveTerm("mawar", BUNGA, "LEARNED");
    expect(readItem("bunga biru king 10 lagi ya", listShopTerms("mawar"))).toMatchObject({
      sku: "SPR-MLB-180",
      amount: 10,
      missing: [],
      learnedTerm: "bunga biru",
    });
  });

  it("tetap menanyakan ukuran yang belum disebut", () => {
    saveTerm("mawar", BUNGA, "LEARNED");
    const item = readItem("Kak, bunga biru 5", listShopTerms("mawar"));
    expect(item).toMatchObject({ name: "Sprei Melati Biru", missing: ["Ukuran"] });
    expect(item?.sku).toBeUndefined();
  });

  it("hanya berlaku untuk toko asalnya", () => {
    saveTerm("mawar", BUNGA, "LEARNED");
    expect(readItem("bunga biru king 10", listShopTerms("anggrek"))?.missing).toEqual(["Produk"]);
  });

  it("tidak dipakai untuk jenis barang lain", () => {
    saveTerm("mawar", BUNGA, "LEARNED");
    expect(readItem("bedcover bunga biru king 10", listShopTerms("mawar"))?.missing).toEqual([
      "Produk",
    ]);
  });

  it("diabaikan selama barangnya belum ada di stok", () => {
    saveTerm("mawar", { term: "bunga biru", productName: "Sprei Tulip" }, "MANUAL");
    expect(readItem("bunga biru king 10", listShopTerms("mawar"))?.missing).toEqual(["Produk"]);
  });

  it("mengganti arti lama dengan arti baru", () => {
    saveTerm("mawar", BUNGA, "LEARNED");
    saveTerm("mawar", { term: "bunga biru", productName: "Sprei Mawar Biru" }, "MANUAL");
    expect(listShopTerms("mawar")).toHaveLength(1);
    expect(listShopTerms("mawar")[0].productName).toBe("Sprei Mawar Biru");
  });

  it("mengambil sebutannya saja dari pesan pelanggan", () => {
    expect(termFrom("Kak, sprei bunga biru king 20 ya")).toBe("bunga biru");
    expect(termFrom("sprei king 20")).toBeNull();
  });
});
