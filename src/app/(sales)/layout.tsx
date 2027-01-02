import { NoticeProvider } from "@/components/layout/notice";
import { SalesBottomNav, SalesSidebar, SalesTopBar } from "@/components/layout/sales-nav";
import { getUnreadShopCount } from "@/lib/mock-data/chats";
import { requireSalesUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SalesLayout({ children }: { children: React.ReactNode }) {
  await requireSalesUser();
  const unreadShops = await getUnreadShopCount().catch(() => 0);

  return (
    <div className="group/shell flex h-dvh flex-col bg-linear-to-b from-[#f9fbfe] to-[#f4f6fb] lg:grid lg:grid-cols-[14.25rem_minmax(0,1fr)]">
      <SalesTopBar />
      <SalesSidebar unreadShops={unreadShops} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <NoticeProvider>
          <main className="min-h-0 flex-1 overflow-y-auto pb-20 has-data-conversation:pb-0 lg:pb-0">
            {children}
          </main>
        </NoticeProvider>
      </div>
      <SalesBottomNav unreadShops={unreadShops} />
    </div>
  );
}
