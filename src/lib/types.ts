export type RequestStatus =
  | "PROCESSING"
  | "WAITING_APPROVAL"
  | "WAITING_CUSTOMER"
  | "COMPLETED"
  | "ANSWERED"
  | "NO_REPLY"
  | "REJECTED"
  | "FAILED";

export type RequestLabel = "ORDER" | "QUESTION" | "MANUAL";

export type Channel = "WEB" | "WHATSAPP";

export type MessageSender = "CUSTOMER" | "SALES";

export type ChatSummary = {
  customerId: string;
  customerName: string;
  channel: Channel;
  label: RequestLabel;
  status: RequestStatus;
  unreadCount: number;
  lastMessage: {
    sender: MessageSender;
    text: string;
    createdAt: string;
  };
};
