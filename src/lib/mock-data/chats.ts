import { getOrderCard } from "@/lib/mock-data/order-cards";
import type {
  Channel,
  ChatSummary,
  Conversation,
  Message,
  RequestLabel,
  RequestStatus,
} from "@/lib/types";

// [sender, minutes ago, text]
type MockMessage = ["customer" | "sales", number, string];

type MockChat = {
  id: string;
  name: string;
  discount: number;
  label: RequestLabel;
  status: RequestStatus;
  unread: number;
  messages: MockMessage[];
  channel?: Channel;
};

type StoredChat = Omit<MockChat, "messages"> & { messages: Message[] };

const DAY = 24 * 60;

const CHATS: MockChat[] = [
  {
    id: "mawar",
    name: "Toko Mawar",
    discount: 6,
    label: "ORDER",
    status: "WAITING_APPROVAL",
    unread: 1,
    messages: [
      ["customer", 4 * DAY + 20, "Kak, bedcover senja king ready 10?"],
      ["sales", 4 * DAY + 14, "Ada Kak. Bedcover Senja King tersedia 24 buah. Mau pesan berapa?"],
      ["customer", 4 * DAY + 11, "10 aja kak"],
      ["sales", 4 * DAY + 8, "Baik, pesanannya kami siapkan ya."],
      ["customer", 6, "Mba, kirim sprei bunga biru 20, sama bedcover senja king 10"],
      [
        "sales",
        3,
        "Untuk sprei bunga biru, maksudnya Melati Biru atau Mawar Biru? Ukurannya King 180x200 atau Queen 160x200?",
      ],
      ["customer", 1, "Yang melati, king"],
    ],
  },
  {
    id: "anggrek",
    name: "Toko Anggrek",
    discount: 3,
    label: "ORDER",
    status: "PROCESSING",
    unread: 1,
    messages: [["customer", 4, "Kak, sprei bunga biru 5 ya"]],
  },
  {
    id: "kenanga",
    name: "Toko Kenanga",
    discount: 3,
    label: "ORDER",
    status: "WAITING_APPROVAL",
    unread: 1,
    channel: "WHATSAPP",
    messages: [["customer", 9, "Pagi, minta sprei melati biru king 10 sama mawar biru queen 20"]],
  },
  {
    id: "kamboja",
    name: "Toko Kamboja",
    discount: 3,
    label: "ORDER",
    status: "WAITING_APPROVAL",
    unread: 0,
    messages: [["customer", 13, "Kak, mawar king 6 lagi ya, sama bedcover senja queen 3"]],
  },
  {
    id: "cempaka",
    name: "Toko Cempaka",
    discount: 3,
    label: "QUESTION",
    status: "WAITING_APPROVAL",
    unread: 0,
    messages: [["customer", 16, "Melati biru king ada kak?"]],
  },
  {
    id: "flamboyan",
    name: "Toko Flamboyan",
    discount: 3,
    label: "MANUAL",
    status: "WAITING_APPROVAL",
    unread: 0,
    messages: [
      ["customer", 26, "Siang kak"],
      ["customer", 25, "Barangnya cacat, saya mau retur"],
    ],
  },
  {
    id: "dahlia",
    name: "Toko Dahlia",
    discount: 6,
    label: "ORDER",
    status: "WAITING_CUSTOMER",
    unread: 0,
    messages: [
      ["customer", 45, "bedcover senja 8 ya kak"],
      ["sales", 38, "Untuk bedcover senja, ukurannya King 180x200 atau Queen 160x200?"],
    ],
  },
  {
    id: "melur",
    name: "Toko Melur",
    discount: 3,
    label: "ORDER",
    status: "FAILED",
    unread: 0,
    messages: [
      ["customer", 60, "Sprei mawar biru king ada kak?"],
      ["sales", 56, "Ada Kak. Sprei Mawar Biru King tersedia 18 buah. Mau pesan berapa?"],
      ["customer", 52, "oke kirim 10"],
    ],
  },
  {
    id: "teratai",
    name: "Toko Teratai",
    discount: 6,
    label: "QUESTION",
    status: "ANSWERED",
    unread: 0,
    messages: [
      ["customer", 80, "Buka sampai jam berapa?"],
      ["sales", 75, "Kami buka sampai jam 17.00, Kak."],
    ],
  },
  {
    id: "cendana",
    name: "Toko Cendana",
    discount: 3,
    label: "ORDER",
    status: "COMPLETED",
    unread: 0,
    messages: [
      ["customer", DAY + 12, "Pesan sprei laut biru queen 12 kak"],
      ["sales", DAY, "Baik, pesanannya kami siapkan ya."],
    ],
  },
  {
    id: "anyelir",
    name: "Toko Anyelir",
    discount: 6,
    label: "QUESTION",
    status: "NO_REPLY",
    unread: 0,
    messages: [["customer", DAY + 90, "Makasih kak"]],
  },
  {
    id: "seruni",
    name: "Toko Seruni",
    discount: 3,
    label: "QUESTION",
    status: "ANSWERED",
    unread: 0,
    messages: [
      ["customer", 3 * DAY + 7, "Ada gorden merah?"],
      ["sales", 3 * DAY, "Maaf Kak, kami tidak menjual gorden."],
    ],
  },
  {
    id: "kemuning",
    name: "Toko Kemuning",
    discount: 6,
    label: "ORDER",
    status: "REJECTED",
    unread: 0,
    messages: [["customer", 5 * DAY, "sprei polos abu king 200, bisa kirim hari ini?"]],
  },
];

function seed(): StoredChat[] {
  const now = Date.now();
  return CHATS.map((chat) => ({
    ...chat,
    messages: chat.messages.map(([sender, minutesAgo, text], index) => ({
      id: `${chat.id}-${index}`,
      sender: sender === "sales" ? "SALES" : "CUSTOMER",
      text,
      createdAt: new Date(now - minutesAgo * 60_000).toISOString(),
      deliveryStatus: sender === "sales" ? "READ" : null,
    })),
  }));
}

// Kept in server memory and shared by everyone until the server restarts.
const store = globalThis as typeof globalThis & { mockChats?: StoredChat[] };

function getStore() {
  return (store.mockChats ??= seed());
}

function findChat(customerId: string) {
  return getStore().find((chat) => chat.id === customerId);
}

export async function getChats(): Promise<ChatSummary[]> {
  return getStore()
    .map((chat) => ({
      customerId: chat.id,
      customerName: chat.name,
      channel: chat.channel ?? "WEB",
      label: chat.label,
      status: chat.status,
      unreadCount: chat.unread,
      lastMessage: chat.messages[chat.messages.length - 1],
    }))
    .sort((a, b) => b.lastMessage.createdAt.localeCompare(a.lastMessage.createdAt));
}

export async function getConversation(customerId: string): Promise<Conversation | null> {
  const chat = findChat(customerId);
  if (!chat) return null;
  return {
    customerId: chat.id,
    customerName: chat.name,
    discountPercent: chat.discount,
    unreadCount: chat.unread,
    messages: [...chat.messages],
    orderCard: chat.status === "WAITING_APPROVAL" ? getOrderCard(chat.id) : null,
  };
}

export async function getUnreadShopCount(): Promise<number> {
  return getStore().filter((chat) => chat.unread > 0).length;
}

export async function markChatRead(customerId: string): Promise<void> {
  const chat = findChat(customerId);
  if (chat) chat.unread = 0;
}

export async function addSalesReply(
  customerId: string,
  messageId: string,
  text: string,
): Promise<void> {
  const chat = findChat(customerId);
  if (!chat) throw new Error("Chat not found");
  if (chat.messages.some((message) => message.id === messageId)) return;
  chat.messages.push({
    id: messageId,
    sender: "SALES",
    text,
    createdAt: new Date().toISOString(),
    deliveryStatus: "SENT",
  });
}
