import {
  getAgentView,
  markReadByCustomer,
  receiveCustomerMessage,
} from "@/lib/mock-data/chats";
import type { AgentConversation, Message, Seller, SellerSummary } from "@/lib/types";

const SHOP_ID = "mawar";
const MAIN_SELLER_ID = "griya-senja";

export const currentShop = { name: "Toko Mawar" };

const SELLERS: Seller[] = [
  { id: MAIN_SELLER_ID, name: "Griya Senja", goods: "Perlengkapan tidur", city: "Bandung", color: "#2b66cc" },
  { id: "linen-awan", name: "Linen Awan", goods: "Handuk dan linen", city: "Semarang", color: "#0b7a94" },
  { id: "rumah-kapas", name: "Rumah Kapas", goods: "Bantal dan guling", city: "Solo", color: "#33339b" },
  { id: "dapur-ceria", name: "Dapur Ceria", goods: "Alat dapur", city: "Surabaya", color: "#a34a12" },
  { id: "tirai-senada", name: "Tirai Senada", goods: "Gorden dan karpet", city: "Bandung", color: "#7a3f9d" },
  { id: "camilan-nusa", name: "Camilan Nusa", goods: "Makanan ringan", city: "Malang", color: "#a32a56" },
  { id: "pena-jaya", name: "Pena Jaya", goods: "Alat tulis", city: "Yogyakarta", color: "#2f6b3a" },
  { id: "rumah-resik", name: "Rumah Resik", goods: "Alat kebersihan", city: "Jakarta", color: "#1f6f78" },
];

type View = { messages: Message[]; orders: AgentConversation["orders"]; discountPercent: number };

const DAY_MS = 24 * 60 * 60 * 1000;

function seed(): Record<string, Message[]> {
  const message = (
    id: string,
    sender: Message["sender"],
    daysAgo: number,
    text: string,
    deliveryStatus: Message["deliveryStatus"] = "READ",
  ): Message => ({
    id,
    sender,
    text,
    createdAt: new Date(Date.now() - daysAgo * DAY_MS).toISOString(),
    deliveryStatus,
  });
  return {
    "linen-awan": [
      message("linen-1", "CUSTOMER", 1.01, "Handuk putih besar 12, masih ada?"),
      message("linen-2", "SALES", 1, "Masih ada, Kak. Mau dikirim besok?", "SENT"),
    ],
    "rumah-kapas": [
      message("kapas-1", "CUSTOMER", 4.1, "Bantal tidur 10 ya"),
      message("kapas-2", "SALES", 4, "Siap, Kak. 10 bantal tidur sudah dikirim siang ini."),
    ],
  };
}

const store = globalThis as typeof globalThis & { mockOtherSellers?: Record<string, Message[]> };

function getView(sellerId: string): View {
  if (sellerId === MAIN_SELLER_ID) return getAgentView(SHOP_ID);
  const messages = (store.mockOtherSellers ??= seed())[sellerId] ?? [];
  return { messages, orders: [], discountPercent: 0 };
}

function countUnread(messages: Message[]) {
  return messages.filter(
    (message) => message.sender === "SALES" && message.deliveryStatus !== "READ",
  ).length;
}

export async function getSellers(): Promise<SellerSummary[]> {
  return SELLERS.map((seller) => {
    const { messages } = getView(seller.id);
    return {
      ...seller,
      lastMessage: messages.at(-1) ?? null,
      unreadCount: countUnread(messages),
    };
  }).sort((a, b) =>
    (b.lastMessage?.createdAt ?? "").localeCompare(a.lastMessage?.createdAt ?? ""),
  );
}

export async function getAgentConversation(sellerId: string): Promise<AgentConversation | null> {
  const seller = SELLERS.find(({ id }) => id === sellerId);
  if (!seller) return null;
  const view = getView(sellerId);
  return { seller, shopName: currentShop.name, unreadCount: countUnread(view.messages), ...view };
}

export async function markSellerRead(sellerId: string): Promise<void> {
  if (sellerId === MAIN_SELLER_ID) return markReadByCustomer(SHOP_ID);
  for (const message of getView(sellerId).messages) {
    if (message.sender === "SALES") message.deliveryStatus = "READ";
  }
}

export async function sendToSeller(
  sellerId: string,
  messageId: string,
  text: string,
): Promise<void> {
  if (!SELLERS.some(({ id }) => id === sellerId)) throw new Error("Seller not found");
  if (sellerId === MAIN_SELLER_ID) return receiveCustomerMessage(SHOP_ID, messageId, text);
  const messages = ((store.mockOtherSellers ??= seed())[sellerId] ??= []);
  if (messages.some((message) => message.id === messageId)) return;
  messages.push({
    id: messageId,
    sender: "CUSTOMER",
    text,
    createdAt: new Date().toISOString(),
    deliveryStatus: "SENT",
  });
}
