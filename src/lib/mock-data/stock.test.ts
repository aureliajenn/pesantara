import { beforeEach, describe, expect, it } from "vitest";
import {
  addProduct,
  addStock,
  changeItem,
  getItem,
  listStock,
  lockStock,
  shipOrder,
  undoShipment,
} from "./stock";

const SKU = "SPR-LTB-160";

function seen(sku = SKU) {
  const { onHand, price } = getItem(sku);
  return { onHand, price };
}

function status(sku = SKU) {
  return listStock().find((item) => item.sku === sku)?.status;
}

beforeEach(() => {
  delete (globalThis as { mockStock?: unknown }).mockStock;
});

describe("stok", () => {
  it("menyimpan kedatangan baru terpisah dari stok lama", () => {
    expect(addStock(SKU, 50, 180_000, seen())).toBe("SAVED");
    expect(getItem(SKU)).toMatchObject({ freeStock: 74, oldFreeStock: 24, daysInWarehouse: 240 });
    expect(status()).toBe("OLD");
  });

  it("memakai stok paling lama lebih dulu saat dikirim", () => {
    addStock(SKU, 50, 180_000, seen());
    const lines = [{ sku: SKU, quantity: 30 }];
    lockStock(lines);
    expect(getItem(SKU)).toMatchObject({ freeStock: 44, oldFreeStock: 0 });
    shipOrder("SO-1", lines);
    expect(getItem(SKU)).toMatchObject({ onHand: 44, locked: 0, oldFreeStock: 0 });
    expect(status()).toBe("SAFE");
  });

  it("mengembalikan tanggal masuknya saat pengiriman dibatalkan", () => {
    addStock(SKU, 50, 180_000, seen());
    const lines = [{ sku: SKU, quantity: 30 }];
    lockStock(lines);
    shipOrder("SO-1", lines);
    undoShipment("SO-1", lines);
    expect(getItem(SKU)).toMatchObject({ onHand: 74, locked: 30, daysInWarehouse: 240 });
  });

  it("menolak jumlah di bawah stok terkunci", () => {
    expect(changeItem("SPR-MLB-180", 14, 200_000, seen("SPR-MLB-180"))).toBe("BELOW_LOCKED");
    expect(changeItem("SPR-MLB-180", 15, 200_000, seen("SPR-MLB-180"))).toBe("SAVED");
    expect(status("SPR-MLB-180")).toBe("EMPTY");
  });

  it("menolak perubahan kalau stoknya sudah berubah", () => {
    const before = seen();
    addStock(SKU, 1, 180_000, before);
    expect(changeItem(SKU, 20, 180_000, before)).toBe("CHANGED");
  });

  it("menolak SKU dan nama yang sudah dipakai", () => {
    const product = { sku: "NEW-1", productName: "Sprei Anyar", variant: "King", price: 1, quantity: 5 };
    expect(addProduct({ ...product, sku: SKU })).toBe("SKU_TAKEN");
    expect(addProduct({ ...product, productName: "sprei laut biru", variant: "queen" })).toBe(
      "NAME_TAKEN",
    );
    expect(addProduct(product)).toBe("SAVED");
    expect(status("NEW-1")).toBe("LOW");
  });
});
