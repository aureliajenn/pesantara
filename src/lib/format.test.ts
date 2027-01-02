import { describe, expect, it } from "vitest";
import {
  formatChatDay,
  formatChatTime,
  formatDayInSentence,
  formatDate,
  formatDuration,
  formatRupiah,
} from "./format";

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

describe("formatRupiah", () => {
  it("memakai titik sebagai pemisah ribuan", () => {
    expect(formatRupiah(7_050_000)).toBe("Rp7.050.000");
    expect(formatRupiah(0)).toBe("Rp0");
  });

  it("menaruh tanda minus di depan Rp", () => {
    expect(formatRupiah(-450_000)).toBe("−Rp450.000");
  });
});

describe("formatDate", () => {
  it("memakai tanggal WIB", () => {
    expect(formatDate("2026-12-31T17:05:00Z")).toBe("1 Januari 2027");
  });
});

describe("formatDuration", () => {
  it("menampilkan detik dengan satu angka di belakang koma", () => {
    expect(formatDuration(3100)).toBe("3,1 dtk");
    expect(formatDuration(60_000)).toBe("60,0 dtk");
  });
});

describe("formatDayInSentence", () => {
  const now = new Date("2027-01-01T05:00:00Z");

  it("menulis hari dengan huruf kecil dan nama bulan dengan huruf besar", () => {
    expect(formatDayInSentence("2026-12-31T05:00:00Z", now)).toBe("kemarin");
    expect(formatDayInSentence("2026-12-15T05:00:00Z", now)).toBe("15 Desember 2026");
  });
});
