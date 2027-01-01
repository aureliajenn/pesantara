import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Pelanggan | Pesantara" };

export default function PelangganPage() {
  return <EmptyState title="Pelanggan" description="Halaman ini sedang dibuat." />;
}
