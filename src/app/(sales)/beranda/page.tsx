import type { Metadata } from "next";
import { AutoRefresh } from "@/components/auto-refresh";
import { AvailableStock } from "@/components/home/available-stock";
import { ChatSummaryCard } from "@/components/home/chat-summary";
import { OldStock } from "@/components/home/old-stock";
import { RecentChats } from "@/components/home/recent-chats";
import { RecentOrders } from "@/components/home/recent-orders";
import { StatusCounts } from "@/components/home/status-counts";
import { greetingFor } from "@/lib/greeting";
import { getChats, getConversation, getOrders } from "@/lib/mock-data/chats";
import { getPromotions } from "@/lib/mock-data/promotion-flow";
import { listStock } from "@/lib/mock-data/stock";
import { requireSalesUser } from "@/lib/session";

export const metadata: Metadata = { title: "Beranda | Pesantara" };

const LIST_LENGTH = 4;
const STOCK_LENGTH = 6;

export default async function HomePage() {
  await requireSalesUser();
  const [chats, { orders }, { promotions }] = await Promise.all([
    getChats(),
    getOrders(),
    getPromotions(),
  ]);
  const waiting = chats.filter((chat) => chat.status === "WAITING_APPROVAL");
  const newest = waiting[0] && (await getConversation(waiting[0].customerId));
  const stock = listStock();
  const oldStock = stock
    .filter((item) => item.oldFreeStock > 0)
    .sort((a, b) => b.daysInWarehouse - a.daysInWarehouse);

  return (
    <div className="xl:grid xl:h-full xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid grid-cols-1 content-start gap-6 p-4 pb-6 lg:p-6 lg:pt-5 xl:grid-rows-[auto_auto_auto_1fr] xl:overflow-y-auto">
        <h1 className="text-display font-bold tracking-[-0.02em]">{greetingFor(new Date())}</h1>
        <ChatSummaryCard waiting={waiting} newestDraft={newest?.orderCard ?? null} />
        <StatusCounts chats={chats} />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <RecentChats chats={chats.slice(0, LIST_LENGTH)} />
          <RecentOrders
            orders={orders
              .filter((order) => order.shippingStatus !== "CANCELLED")
              .slice(0, LIST_LENGTH)}
          />
        </div>
      </div>
      <aside
        aria-label="Stok"
        className="mx-4 mb-6 flex flex-col gap-6 rounded-panel bg-surface p-5 shadow-panel lg:mx-6 lg:p-6 xl:m-0 xl:justify-between xl:overflow-y-auto xl:rounded-none xl:border-l xl:border-border xl:shadow-none"
      >
        <AvailableStock items={stock.filter((item) => item.freeStock > 0).slice(0, STOCK_LENGTH)} />
        <OldStock items={oldStock.slice(0, LIST_LENGTH)} promotions={promotions} />
      </aside>
      <AutoRefresh />
    </div>
  );
}
