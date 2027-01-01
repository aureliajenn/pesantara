import { describe, expect, it } from "vitest";
import { formatChatDay, formatChatTime } from "./format";

// 1 Januari 2027, 00.30 WIB
const now = new Date("2026-12-31T17:30:00Z");

describe("formatChatTime", () => {
  it("menampilkan jam WIB untuk hari ini", () => {
    expect(formatChatTime("2026-12-31T17:05:00Z", now)).toBe("00.05");
  });

  it("menentukan kemarin dari tanggal WIB", () => {
    expect(formatChatTime("2026-12-31T16:59:00Z", now)).toBe("Kemarin");
  });

  it("menampilkan tanggal untuk pesan lama", () => {
    expect(formatChatTime("2026-12-29T03:00:00Z", now)).toBe("29 Des");
  });
});

describe("formatChatDay", () => {
  it("memakai tanggal WIB untuk pemisah hari", () => {
    expect(formatChatDay("2026-12-31T17:05:00Z", now)).toBe("Hari ini");
    expect(formatChatDay("2026-12-31T16:59:00Z", now)).toBe("Kemarin");
    expect(formatChatDay("2026-12-29T03:00:00Z", now)).toBe("29 Desember 2026");
  });
});
