import { SalesBottomNav, SalesSidebar, SalesTopBar } from "@/components/layout/sales-nav";

const user = { name: "Rani", role: "Sales" };

export default function SalesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh flex-col lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-2 lg:p-2">
      <SalesTopBar />
      <SalesSidebar user={user} />
      <main className="min-h-0 flex-1 overflow-y-auto pb-20 lg:pb-0">{children}</main>
      <SalesBottomNav />
    </div>
  );
}
