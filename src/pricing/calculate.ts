// Perhitungan uang. Semua nilai berupa rupiah bulat.

// Dibulatkan ke rupiah terdekat, nilai setengah ke atas.
// Memakai bilangan bulat agar tidak ada galat pecahan.
export function percentOf(amount: number, percent: number): number {
  return Math.floor((amount * percent + 50) / 100);
}

export function calculateLine(quantity: number, unitPrice: number, offerPercent = 0) {
  const fullPrice = quantity * unitPrice;
  const offerDiscount = percentOf(fullPrice, offerPercent);
  return { offerDiscount, lineTotal: fullPrice - offerDiscount };
}

export function calculateTotals(lineTotals: number[], customerDiscountPercent: number) {
  const subtotal = lineTotals.reduce((sum, lineTotal) => sum + lineTotal, 0);
  const customerDiscountAmount = percentOf(subtotal, customerDiscountPercent);
  return { subtotal, customerDiscountAmount, total: subtotal - customerDiscountAmount };
}
