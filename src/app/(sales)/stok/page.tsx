import type { Metadata } from "next";
import { AutoRefresh } from "@/components/auto-refresh";
import { StockView } from "@/components/stock/stock-view";
import { listStock } from "@/lib/mock-data/stock";
import { requireSalesUser } from "@/lib/session";

export const metadata: Metadata = { title: "Stok | Pesantara" };

export default async function StockPage() {
  await requireSalesUser();
  return (
    <>
      <StockView items={listStock()} />
      <AutoRefresh />
    </>
  );
}
