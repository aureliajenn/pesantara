import type { ItemOption, NewProduct, StockChangeResult, StockItem } from "@/lib/types";

// Stands in for the stock tables. Every arrival is a batch with its own date.

const DAY_MS = 24 * 60 * 60 * 1000;
const OLD_STOCK_DAYS = 180;
const LOW_STOCK_LIMIT = 12;

type Batch = { quantity: number; arrivedAt: number };

type StoredItem = {
  productName: string;
  variant: string;
  price: number;
  locked: number;
  batches: Batch[];
};

type Quantities = { sku: string; quantity: number }[];

type CatalogItem = Pick<StoredItem, "productName" | "variant" | "price" | "locked"> & {
  onHand: number;
  days: number;
};

const CATALOG: Record<string, CatalogItem> = {
  "SPR-MLB-180": { productName: "Sprei Melati Biru", variant: "King", price: 200_000, onHand: 40, locked: 15, days: 45 },
  "SPR-MLB-160": { productName: "Sprei Melati Biru", variant: "Queen", price: 180_000, onHand: 40, locked: 10, days: 60 },
  "SPR-MWB-180": { productName: "Sprei Mawar Biru", variant: "King", price: 205_000, onHand: 22, locked: 4, days: 72 },
  "SPR-MWB-160": { productName: "Sprei Mawar Biru", variant: "Queen", price: 185_000, onHand: 18, locked: 6, days: 38 },
  "SPR-LTB-180": { productName: "Sprei Laut Biru", variant: "King", price: 200_000, onHand: 16, locked: 0, days: 205 },
  "SPR-LTB-160": { productName: "Sprei Laut Biru", variant: "Queen", price: 180_000, onHand: 24, locked: 0, days: 240 },
  "BDC-SNJ-180": { productName: "Bedcover Senja", variant: "King", price: 350_000, onHand: 35, locked: 5, days: 95 },
  "BDC-SNJ-160": { productName: "Bedcover Senja", variant: "Queen", price: 320_000, onHand: 8, locked: 8, days: 110 },
  "BDC-LTB-160": { productName: "Bedcover Laut Biru", variant: "Queen", price: 310_000, onHand: 14, locked: 0, days: 285 },
  "SRB-AWN-50": { productName: "Sarung Bantal Awan", variant: "50x70", price: 35_000, onHand: 60, locked: 0, days: 195 },
};

const store = globalThis as typeof globalThis & {
  mockStock?: Record<string, StoredItem>;
  // The batches each order took, so they can go back with their own dates.
  mockShipments?: Record<string, { sku: string; batches: Batch[] }[]>;
};

function getStock() {
  return (store.mockStock ??= Object.fromEntries(
    Object.entries(CATALOG).map(([sku, { onHand, days, ...item }]) => [
      sku,
      { ...item, batches: [{ quantity: onHand, arrivedAt: Date.now() - days * DAY_MS }] },
    ]),
  ));
}

function countOf(batches: Batch[]) {
  return batches.reduce((sum, batch) => sum + batch.quantity, 0);
}

function fullName({ productName, variant }: Pick<StoredItem, "productName" | "variant">) {
  return `${productName} ${variant}`;
}

// The oldest batch is always used first.
function takeOldest(item: StoredItem, quantity: number) {
  const taken: Batch[] = [];
  let left = quantity;
  for (const batch of item.batches) {
    const used = Math.min(left, batch.quantity);
    if (used < 1) break;
    taken.push({ ...batch, quantity: used });
    batch.quantity -= used;
    left -= used;
  }
  item.batches = item.batches.filter((batch) => batch.quantity > 0);
  return taken;
}

function addBatches(item: StoredItem, batches: Batch[]) {
  for (const { quantity, arrivedAt } of batches) {
    const same = item.batches.find((batch) => batch.arrivedAt === arrivedAt);
    if (same) same.quantity += quantity;
    else item.batches.push({ quantity, arrivedAt });
  }
  item.batches.sort((a, b) => a.arrivedAt - b.arrivedAt);
}

export function isItem(sku: string) {
  return sku in getStock();
}

export function getItem(sku: string) {
  const item = getStock()[sku];
  const onHand = countOf(item.batches);
  const oldest = item.batches[0]?.arrivedAt ?? Date.now();
  const oldOnHand = countOf(
    item.batches.filter((batch) => Date.now() - batch.arrivedAt > OLD_STOCK_DAYS * DAY_MS),
  );
  return {
    name: fullName(item),
    productName: item.productName,
    variant: item.variant,
    price: item.price,
    onHand,
    locked: item.locked,
    freeStock: onHand - item.locked,
    oldFreeStock: Math.max(0, oldOnHand - item.locked),
    daysInWarehouse: Math.floor((Date.now() - oldest) / DAY_MS),
  };
}

// Orders from before today keep the price of their own day, also after a price change.
export function getFirstPrice(sku: string) {
  return CATALOG[sku].price;
}

export function getSkus() {
  return Object.keys(getStock());
}

export function getItemOptions(): ItemOption[] {
  return getSkus().map((sku) => {
    const { name, freeStock } = getItem(sku);
    return { sku, itemName: name, freeStock };
  });
}

export function lockStock(lines: Quantities) {
  for (const { sku, quantity } of lines) getStock()[sku].locked += quantity;
}

export function unlockStock(lines: Quantities) {
  for (const { sku, quantity } of lines) getStock()[sku].locked -= quantity;
}

// Shipping takes the amount out of the locked stock and out of the warehouse.
export function shipOrder(orderNumber: string, lines: Quantities) {
  unlockStock(lines);
  (store.mockShipments ??= {})[orderNumber] = lines.map(({ sku, quantity }) => ({
    sku,
    batches: takeOldest(getStock()[sku], quantity),
  }));
}

export function undoShipment(orderNumber: string, lines: Quantities) {
  for (const { sku, quantity } of lines) {
    const item = getStock()[sku];
    const shipped = store.mockShipments?.[orderNumber]?.find((line) => line.sku === sku);
    // Example orders that were already sent have no shipment: they go back to the oldest batch.
    const arrivedAt = item.batches[0]?.arrivedAt ?? Date.now();
    addBatches(item, shipped?.batches ?? [{ quantity, arrivedAt }]);
  }
  lockStock(lines);
  delete store.mockShipments?.[orderNumber];
}

function statusOf({ freeStock, oldFreeStock }: ReturnType<typeof getItem>): StockItem["status"] {
  if (freeStock < 1) return "EMPTY";
  if (oldFreeStock > 0) return "OLD";
  return freeStock <= LOW_STOCK_LIMIT ? "LOW" : "SAFE";
}

export function listStock(): StockItem[] {
  return getSkus().map((sku) => {
    const item = getItem(sku);
    return { sku, ...item, status: statusOf(item) };
  });
}

// What sales saw in the form. The change is refused when it is no longer true.
type Seen = { onHand: number; price: number };

function isStillTrue(sku: string, seen: Seen) {
  if (!isItem(sku)) return false;
  const { onHand, price } = getItem(sku);
  return onHand === seen.onHand && price === seen.price;
}

// A new arrival is always a batch of today and never changes an older one.
export function addStock(
  sku: string,
  quantity: number,
  price: number,
  seen: Seen,
): StockChangeResult {
  if (!isStillTrue(sku, seen)) return "CHANGED";
  const item = getStock()[sku];
  item.price = price;
  addBatches(item, [{ quantity, arrivedAt: Date.now() }]);
  return "SAVED";
}

export function findProductProblem(product: NewProduct): "SKU_TAKEN" | "NAME_TAKEN" | null {
  const name = fullName(product).toLowerCase();
  if (isItem(product.sku)) return "SKU_TAKEN";
  if (Object.values(getStock()).some((item) => fullName(item).toLowerCase() === name)) {
    return "NAME_TAKEN";
  }
  return null;
}

export function addProduct(product: NewProduct): StockChangeResult {
  const problem = findProductProblem(product);
  if (problem) return problem;
  const { sku, productName, variant, price, quantity } = product;
  getStock()[sku] = {
    productName,
    variant,
    price,
    locked: 0,
    batches: [{ quantity, arrivedAt: Date.now() }],
  };
  return "SAVED";
}

// Less stock comes off the oldest batch, more stock goes to the newest.
export function changeItem(
  sku: string,
  onHand: number,
  price: number,
  seen: Seen,
): StockChangeResult {
  if (!isStillTrue(sku, seen)) return "CHANGED";
  const item = getStock()[sku];
  if (onHand < item.locked) return "BELOW_LOCKED";
  const difference = onHand - seen.onHand;
  if (difference < 0) takeOldest(item, -difference);
  if (difference > 0) {
    const arrivedAt = item.batches.at(-1)?.arrivedAt ?? Date.now();
    addBatches(item, [{ quantity: difference, arrivedAt }]);
  }
  item.price = price;
  return "SAVED";
}
