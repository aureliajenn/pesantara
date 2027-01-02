// Aturan batch stok (S07 aturan 1 dan 5-7). Batch tertua selalu dipakai lebih dahulu.

const DAY_MS = 24 * 60 * 60 * 1000;

export type Batch = { quantity: number; arrivedAt: Date };
export type StockStatus = "EMPTY" | "OLD" | "LOW" | "SAFE";

export function countStock(batches: Batch[]) {
  return batches.reduce((sum, { quantity }) => sum + quantity, 0);
}

export function oldestFirst<Item extends Batch>(batches: Item[]): Item[] {
  return batches.toSorted((a, b) => a.arrivedAt.getTime() - b.arrivedAt.getTime());
}

// Membagi jumlah yang diambil ke setiap batch, mulai dari yang tertua.
export function takeOldest<Item extends Batch>(batches: Item[], quantity: number) {
  if (quantity > countStock(batches)) throw new Error("Jumlah yang diambil melebihi stok");
  let left = quantity;
  const taken: { batch: Item; quantity: number }[] = [];
  for (const batch of oldestFirst(batches)) {
    const used = Math.min(left, batch.quantity);
    if (used > 0) taken.push({ batch, quantity: used });
    left -= used;
  }
  return taken;
}

// Stok terkunci dihitung dari batch tertua, jadi sisanya saja yang masih dapat ditawarkan.
export function countOldFreeStock(
  batches: Batch[],
  locked: number,
  oldStockDays: number,
  now = new Date(),
) {
  const limit = now.getTime() - oldStockDays * DAY_MS;
  const old = batches.filter(({ arrivedAt }) => arrivedAt.getTime() < limit);
  return Math.max(0, countStock(old) - locked);
}

// Lama di gudang dihitung dari batch tertua yang masih tersisa.
export function daysInStock(batches: Batch[], now = new Date()) {
  const oldest = oldestFirst(batches.filter(({ quantity }) => quantity > 0))[0];
  return oldest ? Math.floor((now.getTime() - oldest.arrivedAt.getTime()) / DAY_MS) : 0;
}

export function stockStatus(
  freeStock: number,
  oldFreeStock: number,
  lowStockLimit: number,
): StockStatus {
  if (freeStock < 1) return "EMPTY";
  if (oldFreeStock > 0) return "OLD";
  return freeStock <= lowStockLimit ? "LOW" : "SAFE";
}
