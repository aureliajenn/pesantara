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

export type DeliveryStatus = "PENDING" | "SENT" | "READ" | "FAILED";

export type Message = {
  id: string;
  sender: MessageSender;
  text: string;
  createdAt: string;
  // Only set for messages from sales.
  deliveryStatus: DeliveryStatus | null;
};

export type ChatSummary = {
  customerId: string;
  customerName: string;
  channel: Channel;
  label: RequestLabel;
  status: RequestStatus;
  unreadCount: number;
  lastMessage: Message;
};

export type Conversation = {
  customerId: string;
  customerName: string;
  discountPercent: number;
  unreadCount: number;
  messages: Message[];
};
