import {
  getAgentView,
  markReadByCustomer,
  receiveCustomerMessage,
} from "@/lib/mock-data/chats";
import type { AgentShop } from "@/lib/mock-data/accounts";
import type { AgentConversation, Message, Seller, SellerSummary } from "@/lib/types";

const MAIN_SELLER_ID = "griya-senja";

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

type View = Pick<AgentConversation, "messages" | "orders" | "promotions" | "discountPercent">;

const DAY_MS = 24 * 60 * 60 * 1000;

// Only Toko Mawar has chats with other sellers.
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
    "mawar/linen-awan": [
      message("linen-1", "CUSTOMER", 1.01, "Handuk putih besar 12, masih ada?"),
      message("linen-2", "SALES", 1, "Masih ada, Kak. Mau dikirim besok?", "SENT"),
    ],
    "mawar/rumah-kapas": [
      message("kapas-1", "CUSTOMER", 4.1, "Bantal tidur 10 ya"),
      message("kapas-2", "SALES", 4, "Siap, Kak. 10 bantal tidur sudah dikirim siang ini."),
    ],
  };
}

const store = globalThis as typeof globalThis & { mockOtherSellers?: Record<string, Message[]> };

function getView(shop: AgentShop, sellerId: string): View {
  if (sellerId === MAIN_SELLER_ID) return getAgentView(shop.id);
  const messages = (store.mockOtherSellers ??= seed())[`${shop.id}/${sellerId}`] ?? [];
  return { messages, orders: [], promotions: [], discountPercent: 0 };
}

function countUnread(messages: Message[]) {
  return messages.filter(
    (message) => message.sender === "SALES" && message.deliveryStatus !== "READ",
  ).length;
}

export async function getSellers(shop: AgentShop): Promise<SellerSummary[]> {
  return SELLERS.map((seller) => {
    const { messages } = getView(shop, seller.id);
    return {
      ...seller,
      lastMessage: messages.at(-1) ?? null,
      unreadCount: countUnread(messages),
    };
  }).sort((a, b) =>
    (b.lastMessage?.createdAt ?? "").localeCompare(a.lastMessage?.createdAt ?? ""),
  );
}

export async function getAgentConversation(
  shop: AgentShop,
  sellerId: string,
): Promise<AgentConversation | null> {
  const seller = SELLERS.find(({ id }) => id === sellerId);
  if (!seller) return null;
  const view = getView(shop, sellerId);
  return { seller, shopName: shop.name, unreadCount: countUnread(view.messages), ...view };
}

export async function markSellerRead(shop: AgentShop, sellerId: string): Promise<void> {
  if (sellerId === MAIN_SELLER_ID) return markReadByCustomer(shop.id);
  for (const message of getView(shop, sellerId).messages) {
    if (message.sender === "SALES") message.deliveryStatus = "READ";
  }
}

export async function sendToSeller(
  shop: AgentShop,
  sellerId: string,
  messageId: string,
  text: string,
  promotionId?: string,
): Promise<void> {
  if (!SELLERS.some(({ id }) => id === sellerId)) throw new Error("Seller not found");
  if (sellerId === MAIN_SELLER_ID) return receiveCustomerMessage(shop, messageId, text, promotionId);
  const messages = ((store.mockOtherSellers ??= seed())[`${shop.id}/${sellerId}`] ??= []);
  if (messages.some((message) => message.id === messageId)) return;
  messages.push({
    id: messageId,
    sender: "CUSTOMER",
    text,
    createdAt: new Date().toISOString(),
    deliveryStatus: "SENT",
  });
}
