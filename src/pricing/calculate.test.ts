import { describe, expect, it } from "vitest";
import { calculateLine, calculateTotals, percentOf } from "./calculate";

describe("pembulatan", () => {
  it.each([
    [1_050, 1, 11], // 10,5
    [1_049, 1, 10],
    [50, 1, 1], // 0,5
    [49, 1, 0],
    [0, 15, 0],
    [205_000, 15, 30_750],
    [2_050, 7, 144], // 143,5
  ])("%i x %i%% menjadi %i", (amount, percent, expected) => {
    expect(percentOf(amount, percent)).toBe(expected);
  });
});

it("menghitung F02 kasus 1", () => {
  const lines = [calculateLine(20, 200_000), calculateLine(10, 350_000)];
  expect(lines.map(({ lineTotal }) => lineTotal)).toEqual([4_000_000, 3_500_000]);
  expect(calculateTotals([4_000_000, 3_500_000], 6)).toEqual({
    subtotal: 7_500_000,
    customerDiscountAmount: 450_000,
    total: 7_050_000,
  });
});

it("menghitung F03 kasus 2: diskon penawaran lebih dulu, lalu potongan toko", () => {
  const line = calculateLine(5, 180_000, 10);
  expect(line).toEqual({ offerDiscount: 90_000, lineTotal: 810_000 });
  expect(calculateTotals([line.lineTotal], 6)).toMatchObject({
    customerDiscountAmount: 48_600,
    total: 761_400,
  });
});
