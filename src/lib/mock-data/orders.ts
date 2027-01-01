import { getItem, lockStock, shipStock } from "@/lib/mock-data/order-cards";
import type { Channel, Order, OrderCard, ShippingStatus, ShopOrderSummary } from "@/lib/types";

// [days ago, order number, [sku, quantity, offer discount in percent]...]
type MockOrder = [number, string, ...[sku: string, quantity: number, offerPercent?: number][]];

const ORDERS: Record<string, MockOrder[]> = {
  mawar: [
    [21, "INV-0431", ["SPR-MLB-180", 15]],
    [38, "INV-0418", ["SPR-MLB-180", 12], ["BDC-SNJ-180", 4]],
    [59, "INV-0402", ["SPR-MWB-180", 8]],
    [80, "INV-0389", ["SPR-MLB-180", 10]],
  ],
  kenanga: [
    [14, "INV-0436", ["BDC-LTB-160", 3, 15]],
    [47, "INV-0411", ["SPR-MWB-160", 10]],
    [71, "INV-0395", ["SPR-MLB-160", 8]],
  ],
  anggrek: [
    [17, "INV-0434", ["SPR-MWB-160", 6]],
    [35, "INV-0421", ["SPR-MLB-160", 10]],
    [54, "INV-0407", ["SPR-MLB-160", 8]],
    [75, "INV-0392", ["BDC-SNJ-180", 2]],
  ],
  dahlia: [
    [18, "INV-0433", ["SPR-MWB-180", 10]],
    [42, "INV-0415", ["SPR-MLB-180", 8]],
    [65, "INV-0398", ["SPR-LTB-180", 4]],
  ],
  cempaka: [
    [22, "INV-0430", ["SPR-MLB-180", 6]],
    [50, "INV-0410", ["SPR-MWB-180", 5]],
  ],
  teratai: [
    [24, "INV-0428", ["BDC-SNJ-180", 6]],
    [52, "INV-0408", ["SPR-MLB-180", 10]],
  ],
  seruni: [[37, "INV-0419", ["SPR-MWB-160", 8]]],
  flamboyan: [[29, "INV-0425", ["SPR-MWB-160", 5]]],
  cendana: [
    [1, "SO-0007", ["SPR-LTB-160", 12]],
    [36, "INV-0420", ["SPR-MWB-160", 6]],
    [46, "INV-0412", ["SPR-MLB-160", 5]],
  ],
  kemuning: [
    [31, "INV-0423", ["SPR-MLB-180", 20]],
    [64, "INV-0399", ["SPR-MLB-180", 15]],
  ],
  melur: [[34, "INV-0422", ["BDC-SNJ-180", 4]]],
  kamboja: [[28, "INV-0426", ["SPR-MWB-180", 4]]],
};

const DAY_MS = 24 * 60 * 60 * 1000;
const LAST_SEEDED_NUMBER = 7;

export type OrderShop = { id: string; name: string; discount: number; channel?: Channel };

const store = globalThis as typeof globalThis & { mockOrders?: Order[] };

export function seedOrders(shops: OrderShop[], salesName: string) {
  store.mockOrders ??= shops.flatMap((shop) =>
    (ORDERS[shop.id] ?? []).map(([daysAgo, orderNumber, ...items]): Order => {
      const lines = items.map(([sku, quantity, offerPercent = 0]) => {
        const { name, price } = getItem(sku);
        const offerDiscount = Math.round((quantity * price * offerPercent) / 100);
        return {
          sku,
          itemName: name,
          quantity,
          unitPrice: price,
          offerDiscount,
          amount: quantity * price - offerDiscount,
        };
      });
      const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
      const discountAmount = Math.round((subtotal * shop.discount) / 100);
      const orderedAt = Date.now() - daysAgo * DAY_MS;
      const shipped = orderNumber.startsWith("SO-");
      return {
        orderNumber,
        customerId: shop.id,
        customerName: shop.name,
        channel: "WEB",
        lines,
        subtotal,
        discountPercent: shop.discount,
        discountAmount,
        total: subtotal - discountAmount,
        note: null,
        shippingStatus: shipped ? "SHIPPED" : "RECEIVED",
        shippedAt: new Date(orderedAt + DAY_MS / 8).toISOString(),
        receivedAt: shipped ? null : new Date(orderedAt + 2 * DAY_MS).toISOString(),
        cancelReason: null,
        orderedAt: new Date(orderedAt).toISOString(),
        approvedBy: salesName,
      };
    }),
  );
}

export function listOrders(): Order[] {
  return (store.mockOrders ?? []).toSorted((a, b) => b.orderedAt.localeCompare(a.orderedAt));
}

export function listShopOrders(customerId: string) {
  return listOrders().filter((order) => order.customerId === customerId);
}

export function findOrder(orderNumber: string) {
  return store.mockOrders?.find((order) => order.orderNumber === orderNumber);
}

export function createOrder(card: OrderCard, shop: OrderShop, salesName: string): Order {
  const created = (store.mockOrders ?? []).filter((order) => order.orderNumber.startsWith("SO-"));
  const number = LAST_SEEDED_NUMBER + created.length;
  const order: Order = {
    orderNumber: `SO-${String(number).padStart(4, "0")}`,
    customerId: shop.id,
    customerName: shop.name,
    channel: shop.channel ?? "WEB",
    lines: card.lines.map(({ sku, itemName, quantity, unitPrice, amount, offerDiscount }) => ({
      sku,
      itemName,
      quantity,
      unitPrice,
      offerDiscount: offerDiscount?.amount ?? 0,
      amount: amount - (offerDiscount?.amount ?? 0),
    })),
    subtotal: card.subtotal,
    discountPercent: shop.discount,
    discountAmount: card.discountAmount,
    total: card.total,
    note: card.note,
    shippingStatus: "PREPARING",
    shippedAt: null,
    receivedAt: null,
    cancelReason: null,
    orderedAt: new Date().toISOString(),
    approvedBy: salesName,
  };
  lockStock(order.lines);
  (store.mockOrders ??= []).push(order);
  return order;
}

const NEXT_STATUSES: Record<ShippingStatus, ShippingStatus[]> = {
  PREPARING: ["SHIPPED"],
  SHIPPED: ["PREPARING", "RECEIVED"],
  RECEIVED: [],
  CANCELLED: [],
};

export function moveOrder(order: Order, status: ShippingStatus) {
  if (!NEXT_STATUSES[order.shippingStatus].includes(status)) return false;
  const now = new Date().toISOString();
  if (status === "SHIPPED") shipStock(order.lines, 1);
  if (status === "PREPARING") shipStock(order.lines, -1);
  order.shippedAt = status === "PREPARING" ? null : (order.shippedAt ?? now);
  if (status === "RECEIVED") order.receivedAt = now;
  order.shippingStatus = status;
  return true;
}

export function cancel(order: Order, reason: string) {
  if (order.shippingStatus !== "PREPARING") return false;
  lockStock(order.lines.map(({ sku, quantity }) => ({ sku, quantity: -quantity })));
  order.shippingStatus = "CANCELLED";
  order.cancelReason = reason;
  return true;
}

export function summarizeShops(): ShopOrderSummary[] {
  const shops = new Map<string, ShopOrderSummary>();
  for (const order of listOrders()) {
    const shop = shops.get(order.customerId) ?? {
      customerId: order.customerId,
      customerName: order.customerName,
      discountPercent: order.discountPercent,
      orderCount: 0,
      lastOrderedAt: order.orderedAt,
      total: 0,
      shopDiscountTotal: 0,
      offerDiscountTotal: 0,
    };
    shop.orderCount += 1;
    if (order.shippingStatus !== "CANCELLED") {
      shop.total += order.total;
      shop.shopDiscountTotal += order.discountAmount;
      shop.offerDiscountTotal += order.lines.reduce((sum, line) => sum + line.offerDiscount, 0);
    }
    shops.set(order.customerId, shop);
  }
  return [...shops.values()];
}
