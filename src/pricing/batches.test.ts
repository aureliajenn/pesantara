import { describe, expect, it } from "vitest";
import { countOldFreeStock, daysInStock, stockStatus, takeOldest } from "./batches";

const NOW = new Date("2027-01-02T05:00:00Z");
const batch = (quantity: number, daysAgo: number) => ({
  quantity,
  arrivedAt: new Date(NOW.getTime() - daysAgo * 86_400_000),
});

describe("batch stok", () => {
  it("mengambil dari batch tertua lebih dahulu, apa pun urutannya", () => {
    const today = batch(50, 0);
    const old = batch(24, 240);
    expect(takeOldest([today, old], 30)).toEqual([
      { batch: old, quantity: 24 },
      { batch: today, quantity: 6 },
    ]);
    expect(takeOldest([today, old], 10)).toEqual([{ batch: old, quantity: 10 }]);
    expect(takeOldest([old], 0)).toEqual([]);
    expect(() => takeOldest([old], 25)).toThrow();
  });

  it("mengikuti contoh S07: 24 lama ditambah 50 baru, lalu 30 dikirim", () => {
    const before = [batch(24, 240), batch(50, 0)];
    expect(countOldFreeStock(before, 0, 180, NOW)).toBe(24);
    expect(stockStatus(74, 24, 12)).toBe("OLD");

    const after = [batch(44, 0)];
    expect(countOldFreeStock(after, 0, 180, NOW)).toBe(0);
    expect(stockStatus(44, 0, 12)).toBe("SAFE");
  });

  it("menghitung stok terkunci dari batch tertua, tidak pernah di bawah 0", () => {
    const batches = [batch(24, 240), batch(50, 10)];
    expect(countOldFreeStock(batches, 20, 180, NOW)).toBe(4);
    expect(countOldFreeStock(batches, 30, 180, NOW)).toBe(0);
  });

  it("baru menganggap lama setelah lebih dari 180 hari", () => {
    expect(countOldFreeStock([batch(5, 180)], 0, 180, NOW)).toBe(0);
    expect(countOldFreeStock([batch(5, 181)], 0, 180, NOW)).toBe(5);
  });

  it("menghitung lama di gudang dari batch tertua yang masih tersisa", () => {
    expect(daysInStock([batch(0, 300), batch(4, 30), batch(2, 5)], NOW)).toBe(30);
    expect(daysInStock([], NOW)).toBe(0);
  });

  it("memilih status pertama yang cocok", () => {
    expect(stockStatus(0, 0, 12)).toBe("EMPTY");
    expect(stockStatus(5, 2, 12)).toBe("OLD");
    expect(stockStatus(12, 0, 12)).toBe("LOW");
    expect(stockStatus(13, 0, 12)).toBe("SAFE");
  });
});
