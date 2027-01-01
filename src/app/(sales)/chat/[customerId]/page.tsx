import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Conversation } from "@/components/chat/conversation";
import { ConversationHeader } from "@/components/chat/conversation-header";
import { getConversation } from "@/lib/mock-data/chats";

export const metadata: Metadata = { title: "Chat | Pesantara" };

export default async function ConversationPage({ params }: PageProps<"/chat/[customerId]">) {
  const { customerId } = await params;
  const conversation = await getConversation(customerId);
  if (!conversation) notFound();

  return (
    <>
      <ConversationHeader
        title={conversation.customerName}
        detail={`Potongan ${conversation.discountPercent}%`}
      />
      <Conversation key={customerId} conversation={conversation} />
    </>
  );
}
