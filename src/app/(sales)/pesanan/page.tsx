import type { Metadata } from "next";
import { OrdersView } from "@/components/orders/orders-view";
import { getOrders } from "@/lib/mock-data/chats";
import { requireSalesUser } from "@/lib/session";

export const metadata: Metadata = { title: "Pesanan | Pesantara" };

export default async function OrdersPage() {
  await requireSalesUser();
  const { orders, shops } = await getOrders();
  return <OrdersView orders={orders} shops={shops} />;
}
