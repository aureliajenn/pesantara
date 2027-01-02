import { SalesBottomNav, SalesSidebar, SalesTopBar } from "@/components/layout/sales-nav";
import { getUnreadShopCount } from "@/lib/mock-data/chats";
import { requireSalesUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SalesLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSalesUser();
  const unreadShops = await getUnreadShopCount().catch(() => 0);

  return (
    <div className="group/shell flex h-dvh flex-col lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-2 lg:p-2">
      <SalesTopBar />
      <SalesSidebar user={user} unreadShops={unreadShops} />
      <main className="min-h-0 flex-1 overflow-y-auto pb-20 has-data-conversation:pb-0 lg:pb-0">{children}</main>
      <SalesBottomNav unreadShops={unreadShops} />
    </div>
  );
}
