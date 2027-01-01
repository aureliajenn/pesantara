import { describe, expect, it } from "vitest";
import { promotionMessage } from "./promotion-message";

const UNTIL = "2027-01-07T18:00:00Z";

describe("promotionMessage", () => {
  it("menulis satu barang dalam satu kalimat, dengan tanggal WIB", () => {
    expect(promotionMessage("Toko Mawar", [{ itemName: "Sprei", discountPercent: 10 }], UNTIL)).toBe(
      "Halo Toko Mawar, ada penawaran khusus Sprei diskon 10% sampai 8 Januari. Mau dikirim sekalian?",
    );
  });

  it("membuat daftar untuk beberapa barang dan tidak menulis diskon 0%", () => {
    const items = [
      { itemName: "Sprei", discountPercent: 10 },
      { itemName: "Bedcover", discountPercent: 0 },
    ];
    expect(promotionMessage("Toko Mawar", items, UNTIL)).toBe(
      "Halo Toko Mawar, ada penawaran khusus sampai 8 Januari.\n• Sprei, diskon 10%\n• Bedcover\nMau dikirim sekalian?",
    );
  });
});
