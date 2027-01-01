import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AgentConversation } from "@/components/agent/agent-conversation";
import { getAgentConversation } from "@/lib/mock-data/sellers";

export const metadata: Metadata = { title: "Chat | Pesantara" };

export default async function SellerPage({ params }: PageProps<"/agen/[sellerId]">) {
  const { sellerId } = await params;
  const conversation = await getAgentConversation(sellerId);
  if (!conversation) notFound();

  return <AgentConversation key={sellerId} conversation={conversation} />;
}
