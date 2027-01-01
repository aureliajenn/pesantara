import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConversationView } from "@/components/chat/conversation-view";
import { getConversation } from "@/lib/mock-data/chats";

export const metadata: Metadata = { title: "Chat | Pesantara" };

export default async function ConversationPage({ params }: PageProps<"/chat/[customerId]">) {
  const { customerId } = await params;
  const conversation = await getConversation(customerId);
  if (!conversation) notFound();

  return <ConversationView key={customerId} conversation={conversation} />;
}
