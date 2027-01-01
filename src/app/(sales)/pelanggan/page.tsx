import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Pelanggan | Pesantara" };

export default function CustomersPage() {
  return (
    <EmptyState
      title="Pilih toko"
      description="Pilih toko di daftar untuk melihat riwayat dan akunnya."
      className="flex-1 content-center bg-background"
    />
  );
}
