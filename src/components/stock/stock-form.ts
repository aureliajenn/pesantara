import type { StockChangeResult } from "@/lib/types";

// "180.000" and "180000" are the same number.
export function toWholeNumber(text: string) {
  const digits = text.replace(/[.\s]/g, "");
  return /^\d{1,9}$/.test(digits) ? Number(digits) : NaN;
}

export const MAX_QUANTITY = 100_000;
export const MAX_PRICE = 100_000_000;

export function priceError(text: string) {
  const price = toWholeNumber(text);
  if (!text.trim() || (price >= 1 && price <= MAX_PRICE)) return undefined;
  return "Isi harga dengan angka bulat lebih dari 0.";
}

export type StockProblem = Exclude<StockChangeResult, "SAVED"> | "FAILED";

export const STOCK_PROBLEMS: Record<StockProblem, string> = {
  CHANGED: "Stok atau harganya baru saja berubah. Tutup, lalu buka lagi untuk melihat angka terbaru.",
  SKU_TAKEN: "SKU ini sudah dipakai barang lain.",
  NAME_TAKEN: "Barang dengan nama dan varian ini sudah ada. Pilih dari daftar untuk menambah stoknya.",
  BELOW_LOCKED: "Jumlahnya tidak boleh di bawah stok yang terkunci untuk pesanan.",
  FAILED: "Belum tersimpan. Periksa koneksi, lalu coba lagi.",
};
