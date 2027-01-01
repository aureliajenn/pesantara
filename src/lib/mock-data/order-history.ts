import { getItem } from "@/lib/mock-data/order-cards";
import type { PastOrder } from "@/lib/types";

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

export function getPastOrders(shop: { id: string; discount: number }): PastOrder[] {
  return (ORDERS[shop.id] ?? []).map(([daysAgo, orderNumber, ...lines]) => {
    const subtotal = lines.reduce((sum, [sku, quantity, offerPercent = 0]) => {
      const amount = quantity * getItem(sku).price;
      return sum + amount - Math.round((amount * offerPercent) / 100);
    }, 0);
    return {
      orderNumber,
      lines: lines.map(([sku, quantity]) => ({ itemName: getItem(sku).name, quantity })),
      total: subtotal - Math.round((subtotal * shop.discount) / 100),
      shippingStatus: "RECEIVED",
      orderedAt: new Date(Date.now() - daysAgo * DAY_MS).toISOString(),
    };
  });
}
