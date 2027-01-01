import { describe, expect, it } from "vitest";
import { hasDifferentTotal } from "./reply-total";

describe("hasDifferentTotal", () => {
  it("menerima total yang sama dengan pesanan", () => {
    expect(hasDifferentTotal("Subtotal Rp7.500.000\nTotal Rp7.050.000.", 7_050_000)).toBe(false);
    expect(hasDifferentTotal("totalnya rp 7.050.000 ya Kak", 7_050_000)).toBe(false);
  });

  it("menemukan total yang berbeda", () => {
    expect(hasDifferentTotal("Total Rp7.000.000", 7_050_000)).toBe(true);
  });

  it("mengabaikan teks tanpa total", () => {
    expect(hasDifferentTotal("2 × Sprei, Rp400.000\nMakasih Kak", 7_050_000)).toBe(false);
  });
});
