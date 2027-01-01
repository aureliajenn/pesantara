import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Pesanan | Pesantara" };

export default function PesananPage() {
  return <EmptyState title="Pesanan" description="Halaman ini sedang dibuat." />;
}
