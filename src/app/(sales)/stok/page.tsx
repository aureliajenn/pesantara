import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Stok | Pesantara" };

export default function StokPage() {
  return <EmptyState title="Stok" description="Halaman ini sedang dibuat." />;
}
