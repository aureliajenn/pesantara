// Finds a "Total Rp…" in a reply that does not match the approved order.
export function hasDifferentTotal(text: string, orderTotal: number) {
  const totals = text.matchAll(/\btotal[^\n]*?rp\s*(\d[\d.]*)/gi);
  return [...totals].some(([, amount]) => Number(amount.replace(/\./g, "")) !== orderTotal);
}
