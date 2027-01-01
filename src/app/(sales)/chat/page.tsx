import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Chat | Pesantara" };

export default function ChatPage() {
  return <EmptyState title="Chat" description="Halaman ini sedang dibuat." />;
}
