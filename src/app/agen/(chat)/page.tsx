import type { Metadata } from "next";
import { FindSellerButton } from "@/components/agent/find-seller-button";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Chat | Pesantara" };

export default function AgentPage() {
  return (
    <EmptyState
      title="Mau pesan ke siapa?"
      description="Cari nama penjual, kota, atau jenis barang."
      action={<FindSellerButton />}
      className="flex-1 content-center bg-background"
    />
  );
}
