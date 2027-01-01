import { describe, expect, it } from "vitest";
import { isMobilePhone, normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it("menyamakan semua cara menulis nomor", () => {
    for (const phone of ["0812-0000-0001", "+62 812 0000 0001", "6281200000001"]) {
      expect(normalizePhone(phone)).toBe("081200000001");
    }
  });
});

describe("isMobilePhone", () => {
  it("hanya menerima nomor yang diawali 08", () => {
    expect(isMobilePhone("081200000001")).toBe(true);
    expect(isMobilePhone("0221234567")).toBe(false);
    expect(isMobilePhone("0812")).toBe(false);
  });
});
