import { Suspense } from "react";
import { AgentPanes } from "@/components/agent/agent-panes";
import { SellerList } from "@/components/agent/seller-list";
import { AutoRefresh } from "@/components/auto-refresh";
import { ReloadButton } from "@/components/ui/reload-button";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { getSellers } from "@/lib/mock-data/sellers";
import { requireAgentShop } from "@/lib/session";

export const dynamic = "force-dynamic";

async function SellerListLoader() {
  const shop = await requireAgentShop();
  const sellers = await getSellers(shop).catch(() => null);
  if (!sellers) {
    return (
      <ErrorState
        title="Daftar chat gagal dimuat"
        description="Periksa koneksi internet, lalu muat ulang."
        action={<ReloadButton />}
        className="flex-1 content-center"
      />
    );
  }
  return <SellerList sellers={sellers} />;
}

export default async function AgentLayout({ children }: { children: React.ReactNode }) {
  const shop = await requireAgentShop();

  return (
    <AgentPanes
      shopName={shop.name}
      list={
        <Suspense fallback={<LoadingState label="Memuat daftar chat…" className="flex-1 px-4" />}>
          <SellerListLoader />
        </Suspense>
      }
    >
      <AutoRefresh />
      {children}
    </AgentPanes>
  );
}
