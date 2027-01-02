import { describe, expect, it } from "vitest";
import { describeCustomer } from "./customer-traits";
import type { Order } from "./types";

function order(day: number, items: string[], total: number, status = "RECEIVED"): Order {
  return {
    orderNumber: `INV-${day}`,
    orderedAt: `2026-12-${String(day).padStart(2, "0")}T03:00:00Z`,
    lines: items.map((itemName) => ({ itemName })),
    total,
    shippingStatus: status,
  } as Order;
}

describe("describeCustomer", () => {
  it("kosong kalau belum ada pesanan atau semuanya dibatalkan", () => {
    expect(describeCustomer([])).toEqual([]);
    expect(describeCustomer([order(1, ["Sprei King"], 100, "CANCELLED")])).toEqual([]);
  });

  it("menghitung barang, ukuran, jarak, dan rata-rata", () => {
    const traits = describeCustomer([
      order(21, ["Sprei Laut King", "Bedcover Senja King"], 300),
      order(11, ["Sprei Laut Queen"], 100),
      order(1, ["Sprei Mawar King"], 200),
    ]);
    expect(traits.map(({ value }) => value)).toEqual([
      "Sprei Laut",
      "King",
      "Rata-rata 10 hari",
      expect.stringContaining("200"),
    ]);
    expect(traits[1].detail).toBe("Ada di 2 dari 3 pesanan");
  });

  it("tidak membuat pola dari satu pesanan", () => {
    const [product, , gap] = describeCustomer([order(5, ["Sprei Laut King"], 100)]);
    expect(product.value).toBe("Belum ada yang berulang");
    expect(gap.value).toBe("Baru satu pesanan");
  });
});
