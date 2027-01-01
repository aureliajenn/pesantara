import type { Metadata } from "next";
import { AutoRefresh } from "@/components/auto-refresh";
import { PromotionsView } from "@/components/promotions/promotions-view";
import { getPromotions } from "@/lib/mock-data/promotion-flow";
import { requireSalesUser } from "@/lib/session";

export const metadata: Metadata = { title: "Promosi | Pesantara" };

export default async function PromotionsPage() {
  await requireSalesUser();
  const data = await getPromotions();
  return (
    <>
      <PromotionsView {...data} />
      <AutoRefresh />
    </>
  );
}
