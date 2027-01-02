import { describe, expect, it } from "vitest";
import { ordersToCsv } from "./order-csv";
import type { Order } from "./types";

const order: Order = {
  orderNumber: "SO-0008",
  customerId: "mawar",
  customerName: "=Toko; \"Mawar\"",
  channel: "WEB",
  lines: [
    { sku: "A", itemName: "Sprei", quantity: 2, unitPrice: 1000, offerPercent: 0, offerDiscount: 0, amount: 2000 },
    { sku: "B", itemName: "Bedcover", quantity: 1, unitPrice: 500, offerPercent: 10, offerDiscount: 50, amount: 450 },
  ],
  subtotal: 2450,
  discountPercent: 6,
  discountAmount: 147,
  total: 2303,
  note: null,
  shippingStatus: "PREPARING",
  shippedAt: null,
  receivedAt: null,
  cancelReason: null,
  orderedAt: "2026-12-31T17:05:00Z",
  approvedBy: "Rani",
  replyStatus: "SENT",
  steps: [],
};

describe("ordersToCsv", () => {
  const rows = ordersToCsv([order]).split("\r\n");

  it("membuat satu baris untuk setiap barang", () => {
    expect(rows).toHaveLength(3);
    expect(rows[2]).toContain("Bedcover;1;500;50;450;6;");
  });

  it("memakai waktu WIB", () => {
    expect(rows[1]).toContain("SO-0008;1 Januari 2027;00.05;");
  });

  it("mengamankan teks yang mirip rumus dan pemisah kolom", () => {
    expect(rows[1]).toContain('"\'=Toko; ""Mawar"""');
  });
});
