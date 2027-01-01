import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AgentConversation } from "@/components/agent/agent-conversation";
import { getAgentConversation } from "@/lib/mock-data/sellers";
import { requireAgentShop } from "@/lib/session";

export const metadata: Metadata = { title: "Chat | Pesantara" };

export default async function SellerPage({ params }: PageProps<"/agen/[sellerId]">) {
  const shop = await requireAgentShop();
  const { sellerId } = await params;
  const conversation = await getAgentConversation(shop, sellerId);
  if (!conversation) notFound();

  return <AgentConversation key={sellerId} conversation={conversation} />;
}
