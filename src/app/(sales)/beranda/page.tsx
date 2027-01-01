import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Beranda | Pesantara" };

export default function BerandaPage() {
  return <EmptyState title="Beranda" description="Halaman ini sedang dibuat." />;
}
