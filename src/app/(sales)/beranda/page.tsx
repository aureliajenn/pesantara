import type { Metadata } from "next";
import { AutoRefresh } from "@/components/auto-refresh";
import { ChatListItem } from "@/components/chat/chat-list-item";
import { ChatSummaryCard } from "@/components/home/chat-summary";
import { OldStock } from "@/components/home/old-stock";
import { RecentOrders } from "@/components/home/recent-orders";
import { StatusCounts } from "@/components/home/status-counts";
import { PageHeader } from "@/components/layout/page-header";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { greetingFor } from "@/lib/greeting";
import { getChats, getOrders } from "@/lib/mock-data/chats";
import { getPromotions } from "@/lib/mock-data/promotion-flow";
import { listStock } from "@/lib/mock-data/stock";
import { requireSalesUser } from "@/lib/session";

export const metadata: Metadata = { title: "Beranda | Pesantara" };

const LIST_LENGTH = 4;

export default async function HomePage() {
  const user = await requireSalesUser();
  const [chats, { orders }, { promotions }] = await Promise.all([
    getChats(),
    getOrders(),
    getPromotions(),
  ]);
  const oldStock = listStock()
    .filter((item) => item.oldFreeStock > 0)
    .sort((a, b) => b.daysInWarehouse - a.daysInWarehouse);

  return (
    <>
      <PageHeader title={`${greetingFor(new Date())}, ${user.name}`} />
      <div className="grid grid-cols-1 gap-4 px-4 pb-6 lg:px-6">
        <ChatSummaryCard waiting={chats.filter((chat) => chat.status === "WAITING_APPROVAL")} />
        <StatusCounts chats={chats} />
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <Card
            title="Chat terbaru"
            flush
            action={
              <ButtonLink href="/chat" variant="ghost" aria-label="Lihat semua chat">
                Lihat semua
              </ButtonLink>
            }
          >
            {chats.length ? (
              <ul className="grid grid-cols-1 gap-0.5 p-2 pt-0">
                {chats.slice(0, LIST_LENGTH).map((chat) => (
                  <li key={chat.customerId}>
                    <ChatListItem chat={chat} active={false} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 pb-4 text-muted lg:px-5">
                Chat muncul di sini setelah toko mengirim pesan pertama.
              </p>
            )}
          </Card>
          <RecentOrders
            orders={orders
              .filter((order) => order.shippingStatus !== "CANCELLED")
              .slice(0, LIST_LENGTH)}
          />
          <OldStock items={oldStock.slice(0, LIST_LENGTH)} promotions={promotions} />
        </div>
      </div>
      <AutoRefresh />
    </>
  );
}
