import { describe, expect, it } from "vitest";
import { isPromotionStop, readPromotionAnswer } from "./read-promotion";

const ONE = ["SPR-LTB-160"];
const TWO = ["SPR-LTB-180", "BDC-LTB-160"];

function items(text: string, skus: string[]) {
  const answer = readPromotionAnswer(text, skus);
  return answer?.type === "ACCEPTED" ? answer.items.map(({ sku, amount }) => [sku, amount]) : answer;
}

describe("readPromotionAnswer", () => {
  it("menerima promosi walaupun jumlahnya belum disebut", () => {
    expect(items("Mau", ONE)).toEqual([]);
    expect(items("oke kak", TWO)).toEqual([]);
  });

  it("membaca jumlah untuk satu barang", () => {
    expect(items("Mau 5", ONE)).toEqual([["SPR-LTB-160", 5]]);
  });

  it("melengkapi ukuran dari barang yang dipromosikan", () => {
    expect(items("sprei laut biru 5 dan bedcover 3", TWO)).toEqual([
      ["SPR-LTB-180", 5],
      ["BDC-LTB-160", 3],
    ]);
  });

  it("membaca penolakan, pertanyaan, dan keluhan", () => {
    expect(readPromotionAnswer("Tidak dulu", ONE)).toEqual({ type: "DECLINED" });
    expect(readPromotionAnswer("Ada yang king gak?", ONE)).toEqual({
      type: "QUESTION",
      sku: "SPR-LTB-180",
      about: "stock",
    });
    expect(readPromotionAnswer("barang kemarin cacat", ONE)).toBeNull();
  });

  it("tidak menganggap pesanan barang lain sebagai jawaban promosi", () => {
    expect(readPromotionAnswer("sprei melati biru king 5", ONE)).toBeNull();
  });
});

describe("isPromotionStop", () => {
  it("mengenali permintaan berhenti", () => {
    expect(isPromotionStop("jangan kirim promo lagi ya")).toBe(true);
    expect(isPromotionStop("Gak usah kirim promosi")).toBe(true);
    expect(isPromotionStop("promo sprei masih ada?")).toBe(false);
  });
});
