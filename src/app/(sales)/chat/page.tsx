import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Chat | Pesantara" };

export default function ChatPage() {
  return (
    <EmptyState
      title="Pilih chat"
      description="Pilih toko di daftar untuk membuka percakapannya."
      className="flex-1 content-center bg-background"
    />
  );
}
