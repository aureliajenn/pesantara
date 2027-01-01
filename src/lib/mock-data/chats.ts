import type { Channel, ChatSummary, MessageSender, RequestLabel, RequestStatus } from "@/lib/types";

type MockChat = {
  id: string;
  name: string;
  label: RequestLabel;
  status: RequestStatus;
  unread: number;
  text: string;
  minutesAgo: number;
  sender?: MessageSender;
  channel?: Channel;
};

const DAY = 24 * 60;

const CHATS: MockChat[] = [
  {
    id: "mawar",
    name: "Toko Mawar",
    label: "ORDER",
    status: "WAITING_APPROVAL",
    unread: 2,
    text: "Yang melati, king",
    minutesAgo: 1,
  },
  {
    id: "anggrek",
    name: "Toko Anggrek",
    label: "ORDER",
    status: "PROCESSING",
    unread: 1,
    text: "Kak, sprei bunga biru 5 ya",
    minutesAgo: 4,
  },
  {
    id: "kenanga",
    name: "Toko Kenanga",
    label: "ORDER",
    status: "WAITING_APPROVAL",
    unread: 1,
    text: "Pagi, minta sprei melati biru king 10 sama mawar biru queen 20",
    minutesAgo: 9,
    channel: "WHATSAPP",
  },
  {
    id: "cempaka",
    name: "Toko Cempaka",
    label: "QUESTION",
    status: "WAITING_APPROVAL",
    unread: 0,
    text: "Melati biru king ada kak?",
    minutesAgo: 16,
  },
  {
    id: "flamboyan",
    name: "Toko Flamboyan",
    label: "MANUAL",
    status: "WAITING_APPROVAL",
    unread: 0,
    text: "Barangnya cacat, saya mau retur",
    minutesAgo: 25,
  },
  {
    id: "dahlia",
    name: "Toko Dahlia",
    label: "ORDER",
    status: "WAITING_CUSTOMER",
    unread: 0,
    text: "Untuk bedcover senja, ukurannya King 180x200 atau Queen 160x200?",
    minutesAgo: 38,
    sender: "SALES",
  },
  {
    id: "melur",
    name: "Toko Melur",
    label: "ORDER",
    status: "FAILED",
    unread: 0,
    text: "oke kirim 10",
    minutesAgo: 52,
  },
  {
    id: "teratai",
    name: "Toko Teratai",
    label: "QUESTION",
    status: "ANSWERED",
    unread: 0,
    text: "Kami buka sampai jam 17.00, Kak.",
    minutesAgo: 75,
    sender: "SALES",
  },
  {
    id: "cendana",
    name: "Toko Cendana",
    label: "ORDER",
    status: "COMPLETED",
    unread: 0,
    text: "Baik, pesanannya kami siapkan ya.",
    minutesAgo: DAY,
    sender: "SALES",
  },
  {
    id: "anyelir",
    name: "Toko Anyelir",
    label: "QUESTION",
    status: "NO_REPLY",
    unread: 0,
    text: "Makasih kak",
    minutesAgo: DAY + 90,
  },
  {
    id: "seruni",
    name: "Toko Seruni",
    label: "ORDER",
    status: "REJECTED",
    unread: 0,
    text: "Maaf Kak, kami tidak menjual gorden.",
    minutesAgo: 3 * DAY,
    sender: "SALES",
  },
];

export async function getChats(): Promise<ChatSummary[]> {
  const now = Date.now();
  return CHATS.map((chat) => ({
    customerId: chat.id,
    customerName: chat.name,
    channel: chat.channel ?? "WEB",
    label: chat.label,
    status: chat.status,
    unreadCount: chat.unread,
    lastMessage: {
      sender: chat.sender ?? "CUSTOMER",
      text: chat.text,
      createdAt: new Date(now - chat.minutesAgo * 60_000).toISOString(),
    },
  }));
}

export async function getChat(customerId: string): Promise<ChatSummary | null> {
  const chats = await getChats();
  return chats.find((chat) => chat.customerId === customerId) ?? null;
}

export async function getUnreadShopCount(): Promise<number> {
  const chats = await getChats();
  return chats.filter((chat) => chat.unreadCount > 0).length;
}
