import {
  salesStep,
  timedSteps,
  toolStep,
  type ToolCall,
} from "@/lib/mock-data/agent-steps";
import { buildAnswerCard, redoAnswerWithNote, setTopic } from "@/lib/mock-data/answer-cards";
import {
  buildOrderCard,
  buildOrderReply,
  previewOrderCard,
  redraftWithNote,
  saveOrderDraft,
} from "@/lib/mock-data/order-cards";
import {
  cancel,
  change,
  createOrder,
  findOrder,
  listOrders,
  listShopOrders,
  moveOrder,
  previewChange,
  seedOrders,
  summarizeShops,
} from "@/lib/mock-data/orders";
import {
  acceptsPromotions,
  activeOffers,
  addSentOffer,
  findSentPromotion,
  getPromotionStore,
  markPromotionsUsed,
  recordAnswer,
  seededPromotionMessages,
  stopPromotions,
  validUntil,
  withdrawAnswer,
} from "@/lib/mock-data/promotions";
import {
  clearPromotionQuestion,
  draftPromotionOrder,
  isPromotionStop,
  readPromotionAmount,
  readPromotionAnswer,
  thankForAnswer,
} from "@/lib/mock-data/read-promotion";
import { listShopTerms, saveTerm } from "@/lib/mock-data/learned-terms";
import {
  buildChangeCard,
  getChangeRequest,
  setChangeRequest,
  type ChangeRequest,
} from "@/lib/mock-data/change-cards";
import { buildDoubtCard } from "@/lib/mock-data/doubt-cards";
import {
  askWhetherToOrder,
  forgetPendingItems,
  getDoubtfulItems,
  getOpenItems,
  isDoubtful,
  readFollowUp,
  readNewRequest,
  readRequestedItems,
  redoDoubtWithNote,
  removeNamedItems,
  thankForInterest,
} from "@/lib/mock-data/read-chat";
import {
  keepsOrder,
  readChangeRequest,
  readLineChanges,
  refersToOrder,
} from "@/lib/mock-data/read-change";
import { getQuestionCard, redoQuestionWithNote, setQuestion } from "@/lib/mock-data/question-cards";
import { formatRupiah } from "@/lib/format";
import { describeLines } from "@/lib/order-lines";
import { cancelledOrderMessage, changedOrderMessage } from "@/lib/order-messages";
import { SHIPPING_LABEL } from "@/lib/order-status";
import type {
  AgentOrder,
  AgentPromotion,
  Channel,
  ChatSummary,
  Conversation,
  Message,
  Order,
  OrderCard,
  OrderChangeLine,
  OrderChangePreview,
  OrderEdit,
  OrderOutcome,
  OrderReply,
  PastOrder,
  ProcessStep,
  RequestLabel,
  RequestStatus,
  ShippingStatus,
  ShopOrderSummary,
  ReplyStatus,
  StaleDraft,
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

type StoredChat = Omit<MockChat, "messages"> & {
  messages: Message[];
  outcomes: OrderOutcome[];
  orderReply: OrderReply | null;
  staleDrafts: StaleDraft[];
  // When the imitated agent finishes its work.
  draftReadyAt: number | null;
  manualReason: string;
  steps: ProcessStep[];
};

const DAY = 24 * 60;
const SALES_NAME = "Rani";
const LABEL_NAMES: Record<RequestLabel, string> = {
  ORDER: "Pesanan",
  QUESTION: "Pertanyaan",
  MANUAL: "Perlu ditangani langsung",
};
const NEW_SHOP_DISCOUNT = 3;
const AGENT_WORK_MS = 6000;
const COMPLAINT_REASON =
  "Pelanggan mengeluhkan barang cacat dan meminta retur. Keputusan retur harus dari sales.";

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
    channel: "WEB",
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
    status: "WAITING_APPROVAL",
    unread: 0,
    messages: [["customer", 95, "Makasih kak"]],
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

function pastOutcomes(now: number): Record<string, OrderOutcome> {
  return {
    cendana: {
      label: "ORDER",
      status: "APPROVED",
      orderNumber: "SO-0007",
      shippingStatus: "SHIPPED",
      lines: [{ itemName: "Sprei Laut Biru Queen", quantity: 12 }],
      total: 2_095_200,
      closedBy: SALES_NAME,
      closedAt: new Date(now - (DAY + 3) * 60_000).toISOString(),
    },
    teratai: {
      label: "QUESTION",
      status: "ANSWERED",
      lines: [],
      total: 0,
      closedBy: SALES_NAME,
      closedAt: new Date(now - 75 * 60_000).toISOString(),
    },
    seruni: {
      label: "QUESTION",
      status: "ANSWERED",
      lines: [],
      total: 0,
      closedBy: SALES_NAME,
      closedAt: new Date(now - 3 * DAY * 60_000).toISOString(),
    },
    kemuning: {
      label: "ORDER",
      status: "REJECTED",
      reason: "Barang tidak ada di katalog",
      lines: [],
      total: 0,
      closedBy: SALES_NAME,
      closedAt: new Date(now - (5 * DAY - 10) * 60_000).toISOString(),
    },
  };
}

const READ_PLAN = "Baca chat, tentukan jenisnya, lalu siapkan draf yang sesuai.";

function agentCalls(chat: StoredChat): ToolCall[] {
  if (chat.label === "MANUAL") {
    return [
      ["plan", 800, READ_PLAN],
      ["mark_manual", 100, "Chat ini perlu ditangani langsung. AI tidak membuat draf."],
    ];
  }
  if (chat.label === "QUESTION") {
    const card = buildAnswerCard(chat);
    const found = card.facts.map(({ label, value }) => `${label}: ${value}`).join(". ");
    return [
      ["plan", 800, READ_PLAN],
      ...(card.replyNeeded
        ? [["get_facts", 100, found ? `${found}.` : "Data tidak ditemukan."] satisfies ToolCall]
        : []),
      ...(card.answer
        ? [["draft_reply", 1300, "Draf tersimpan dan belum dikirim."] satisfies ToolCall]
        : []),
    ];
  }
  const change = buildChangeCard(chat.id);
  if (change) {
    const found = change.facts.map(({ label, value }) => `${label}: ${value}`).join(". ");
    return [
      ["plan", 800, READ_PLAN],
      ["get_facts", 100, found ? `${found}.` : "Belum ada pesanan yang dibuat."],
    ];
  }
  const question = draftedQuestionFor(chat);
  const order = question ? null : buildOrderCard(withOffers(chat), []);
  if (!order) {
    return [
      ["plan", 800, READ_PLAN],
      ["read_order", 2800, question?.unclear.join(" ") ?? "Barang belum jelas."],
      ["propose_question", 1200, "Draf tersimpan dan belum dikirim."],
    ];
  }
  const offers = order.offers.map((offer) => `${offer.itemName}, ${offer.discountPercent}%`);
  return [
    ["plan", 900, READ_PLAN],
    ["read_order", 3100, `${order.lines.length} barang terbaca dari chat.`],
    [
      "check_stock_and_price",
      100,
      `Total ${formatRupiah(order.total)} setelah potongan ${chat.discount}%.`,
    ],
    [
      "find_offers",
      2400,
      offers.length ? `Tawaran yang cocok: ${offers.join("; ")}.` : "Tidak ada tawaran yang cocok.",
    ],
    ["propose_order", 1600, "Draf tersimpan. Stok belum berubah."],
  ];
}

// Chats whose draft is no longer open.
const SEEDED_CALLS: Record<string, ToolCall[]> = {
  kemuning: [
    ["plan", 900, READ_PLAN],
    ["read_order", 2900, "“Sprei polos abu” tidak ada di katalog."],
  ],
  cendana: [
    ["plan", 900, READ_PLAN],
    ["read_order", 3000, "1 barang terbaca dari chat."],
    ["check_stock_and_price", 100, "Total Rp2.095.200 setelah potongan 3%."],
    ["propose_order", 1600, "Draf tersimpan. Stok belum berubah."],
  ],
  dahlia: [
    ["plan", 800, READ_PLAN],
    ["read_order", 2800, "Ukuran belum disebut."],
    ["propose_question", 1200, "Draf tersimpan dan belum dikirim."],
  ],
};

function seedSteps(chat: StoredChat): ProcessStep[] {
  if (chat.status === "PROCESSING") return [];
  const lastCustomerMessage = chat.messages.findLast((message) => message.sender === "CUSTOMER");
  const startedAt = Date.parse(lastCustomerMessage?.createdAt ?? chat.messages[0].createdAt);
  if (chat.status === "FAILED") {
    return timedSteps(
      [
        ["plan", 900, READ_PLAN],
        ["read_order", 60_000, "Dihentikan karena melewati batas 60 detik.", true],
      ],
      startedAt,
      61_000,
    );
  }
  const steps = timedSteps(SEEDED_CALLS[chat.id] ?? agentCalls(chat), startedAt, 8000);
  const [outcome] = chat.outcomes;
  if (outcome) {
    const { status, closedAt } = outcome;
    const closings = {
      APPROVED: "Disetujui sales",
      CHANGED: "Pesanan diubah",
      CANCELLED: "Pesanan dibatalkan",
      REJECTED: "Ditolak sales",
      ANSWERED: "Dijawab sales",
      NO_REPLY: "Ditutup sales",
    };
    const closing = closings[status];
    steps.push({ ...salesStep(closing, `Oleh ${SALES_NAME}.`, SALES_NAME), at: closedAt });
  }
  return steps;
}

function seed(): StoredChat[] {
  const now = Date.now();
  const outcomes = pastOutcomes(now);
  const chats = CHATS.map((chat): StoredChat => ({
    ...chat,
    messages: chat.messages.map(([sender, minutesAgo, text], index) => ({
      id: `${chat.id}-${index}`,
      sender: sender === "sales" ? "SALES" : "CUSTOMER",
      text,
      createdAt: new Date(now - minutesAgo * 60_000).toISOString(),
      deliveryStatus: sender === "sales" ? "READ" : null,
    })),
    outcomes: outcomes[chat.id] ? [outcomes[chat.id]] : [],
    orderReply: null,
    staleDrafts: [],
    draftReadyAt: null,
    manualReason: COMPLAINT_REASON,
    steps: [],
  }));
  for (const chat of chats) {
    chat.steps = seedSteps(chat);
    chat.messages = [...chat.messages, ...seededPromotionMessages(chat)].sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt),
    );
  }
  return chats;
}

// Kept in server memory and shared by everyone until the server restarts.
const store = globalThis as typeof globalThis & {
  mockChats?: StoredChat[];
};

function getStore() {
  seedOrders(CHATS, SALES_NAME);
  const chats = (store.mockChats ??= seed());
  for (const chat of chats) {
    if (chat.draftReadyAt === null || chat.draftReadyAt > Date.now()) continue;
    chat.draftReadyAt = null;
    chat.status = "WAITING_APPROVAL";
  }
  return chats;
}

function findChat(customerId: string) {
  return getStore().find((chat) => chat.id === customerId);
}

function isWaiting(chat: StoredChat, label: RequestLabel) {
  return chat.status === "WAITING_APPROVAL" && chat.label === label;
}

function otherWaitingShops(chat: StoredChat) {
  return getStore().filter(
    (other) => other.id !== chat.id && isWaiting(other, "ORDER"),
  );
}

function withOffers(chat: StoredChat) {
  const { id, name, discount } = chat;
  return {
    id,
    name,
    discount,
    acceptsPromotions: acceptsPromotions(id),
    activeOffers: activeOffers(id),
  };
}

function orderCardFor(chat: StoredChat) {
  if (!isWaiting(chat, "ORDER") || getChangeRequest(chat.id)) return null;
  return buildOrderCard(withOffers(chat), otherWaitingShops(chat));
}

function draftedQuestionFor(chat: StoredChat) {
  const doubtful = getDoubtfulItems(chat.id);
  return doubtful ? buildDoubtCard(withOffers(chat), doubtful) : getQuestionCard(chat.id);
}

function questionCardFor(chat: StoredChat) {
  if (!isWaiting(chat, "ORDER") || getChangeRequest(chat.id)) return null;
  return draftedQuestionFor(chat);
}

function changeCardFor(chat: StoredChat) {
  return isWaiting(chat, "ORDER") ? buildChangeCard(chat.id) : null;
}

function answerCardFor(chat: StoredChat) {
  return isWaiting(chat, "QUESTION") ? buildAnswerCard(chat) : null;
}

// A shop can stop promotions while the reply still waits for sales.
function orderReplyFor({ id, orderReply }: StoredChat): OrderReply | null {
  return orderReply && !acceptsPromotions(id) ? { ...orderReply, offers: [] } : orderReply;
}

function pastOrdersFor(chat: StoredChat): PastOrder[] {
  return listShopOrders(chat.id).map(
    ({ orderNumber, lines, total, shippingStatus, orderedAt }) => ({
      orderNumber,
      lines: lines.map(({ itemName, quantity }) => ({ itemName, quantity })),
      total,
      shippingStatus,
      orderedAt,
    }),
  );
}

// Shows the order as it is now, not as it was when sales approved it.
function currentOutcome(outcome: OrderOutcome): OrderOutcome {
  const order = outcome.status === "APPROVED" && findOrder(outcome.orderNumber);
  if (!order) return outcome;
  const { lines, total, shippingStatus } = order;
  return { ...outcome, lines, total, shippingStatus } as OrderOutcome;
}

function logSales(chat: StoredChat, title: string, detail: string) {
  chat.steps.push(salesStep(title, detail, SALES_NAME));
}

function logTool(chat: StoredChat, ...call: ToolCall) {
  chat.steps.push(toolStep(call, Date.now()));
}

// Steps after approval belong to the order and also show in the chat of that shop.
function logOrder(order: Order, ...steps: ProcessStep[]) {
  order.steps.push(...steps);
  findChat(order.customerId)?.steps.push(...steps);
}

function closeWith(chat: StoredChat, status: "ANSWERED" | "NO_REPLY") {
  chat.status = status;
  chat.staleDrafts = [];
  chat.outcomes.push({
    label: chat.label,
    status,
    lines: [],
    total: 0,
    closedBy: SALES_NAME,
    closedAt: new Date().toISOString(),
  });
}

export async function getChats(): Promise<ChatSummary[]> {
  return getStore()
    .filter((chat) => chat.messages.length > 0)
    .map((chat) => ({
      customerId: chat.id,
      customerName: chat.name,
      channel: chat.channel ?? "WEB",
      label: chat.label,
      status: chat.status,
      unreadCount: chat.unread,
      orderCount: listShopOrders(chat.id).length,
      lastMessage: chat.messages[chat.messages.length - 1],
    }))
    .sort((a, b) => b.lastMessage.createdAt.localeCompare(a.lastMessage.createdAt));
}

export async function getConversation(customerId: string): Promise<Conversation | null> {
  const chat = findChat(customerId);
  if (!chat) return null;
  // The seeded chat stays in progress until someone opens it.
  if (chat.status === "PROCESSING" && chat.draftReadyAt === null) startAgent(chat);
  return {
    customerId: chat.id,
    customerName: chat.name,
    discountPercent: chat.discount,
    unreadCount: chat.unread,
    status: chat.status,
    messages: [...chat.messages],
    staleDrafts: [...chat.staleDrafts],
    orderCard: orderCardFor(chat),
    questionCard: questionCardFor(chat),
    answerCard: answerCardFor(chat),
    changeCard: changeCardFor(chat),
    manualReason: isWaiting(chat, "MANUAL") ? chat.manualReason : null,
    outcomes: chat.outcomes.map(currentOutcome),
    orderReply: orderReplyFor(chat),
    steps: chat.steps.filter((step) => Date.parse(step.at) <= Date.now()),
    pastOrders: pastOrdersFor(chat),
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
  logSales(chat, "Dikirim sales", text.split("\n")[0]);
  logTool(chat, "send_chat_reply", 300, "Balasan terkirim.");
}

export async function previewOrderEdit(
  customerId: string,
  edit: OrderEdit,
): Promise<OrderCard | null> {
  const chat = findChat(customerId);
  if (chat?.status !== "WAITING_APPROVAL") return null;
  return previewOrderCard(withOffers(chat), otherWaitingShops(chat), edit);
}

export async function saveOrderEdit(customerId: string, edit: OrderEdit): Promise<boolean> {
  const chat = findChat(customerId);
  if (chat?.status !== "WAITING_APPROVAL" || !saveOrderDraft(customerId, edit)) return false;
  const card = orderCardFor(chat);
  if (card) {
    logSales(
      chat,
      "Pesanan diubah sales",
      `${describeLines(card.lines)}, ${formatRupiah(card.total)}`,
    );
  }
  return true;
}

export async function approveOrder(
  customerId: string,
  revision: string,
  rememberTerm: boolean,
): Promise<boolean> {
  const chat = findChat(customerId);
  const card = chat && orderCardFor(chat);
  if (!card || card.revision !== revision || card.lines.some((line) => line.quantity < 1)) {
    return false;
  }

  const order = createOrder(card, chat, SALES_NAME);
  markPromotionsUsed(customerId, card.lines.map(({ sku }) => sku), order.orderNumber);
  chat.status = "COMPLETED";
  chat.staleDrafts = [];
  chat.outcomes.push({
    label: chat.label,
    status: "APPROVED",
    orderNumber: order.orderNumber,
    shippingStatus: order.shippingStatus,
    lines: order.lines,
    total: order.total,
    closedBy: SALES_NAME,
    closedAt: order.orderedAt,
  });
  chat.orderReply = { ...buildOrderReply(card, chat), orderNumber: order.orderNumber };
  logSales(chat, "Disetujui sales", "Pesanan dibuat sesuai kartu yang disetujui.");
  logTool(chat, "lock_stock", 100, "Stok untuk pesanan ini sudah disisihkan.");
  logTool(chat, "create_sales_order", 100, `${order.orderNumber} dibuat.`);
  order.steps = [...chat.steps];
  if (rememberTerm && card.termToRemember) {
    saveTerm(customerId, card.termToRemember, "LEARNED");
  }
  return true;
}

export async function approveChange(
  customerId: string,
  revision: string,
  reason: string,
): Promise<boolean> {
  const chat = findChat(customerId);
  const request = getChangeRequest(customerId);
  const card = chat && changeCardFor(chat);
  if (!request || !card || card.revision !== revision || card.blockedReason) return false;

  if (request.type === "WITHDRAW") {
    await rejectDraft(customerId, "Pelanggan batal memesan");
    chat.orderReply = {
      body: "Baik Kak, pesanannya tidak kami proses. Kabari saja kalau mau pesan lagi.",
      orderTotal: 0,
      offers: [],
    };
    return true;
  }

  const { orderNumber } = request;
  const saved =
    request.type === "CANCEL"
      ? await cancelOrder(orderNumber, reason, false)
      : await changeOrder(orderNumber, request.lines, card.total, false);
  const order = findOrder(orderNumber);
  if (!saved || !order) return false;
  logOrder(order, toolStep(["change_sales_order", 100, `${orderNumber} disimpan.`], Date.now()));
  order.replyStatus = "PENDING";
  setChangeRequest(customerId, undefined);
  chat.status = "COMPLETED";
  chat.staleDrafts = [];
  chat.outcomes.push({
    label: chat.label,
    status: request.type === "CANCEL" ? "CANCELLED" : "CHANGED",
    orderNumber,
    lines: order.lines.map(({ itemName, quantity }) => ({ itemName, quantity })),
    total: order.total,
    closedBy: SALES_NAME,
    closedAt: new Date().toISOString(),
  });
  // Approving never sends a message, so the reply waits for sales.
  chat.orderReply = {
    orderNumber,
    body:
      request.type === "CANCEL" ? cancelledOrderMessage(orderNumber) : changedOrderMessage(order),
    orderTotal: order.total,
    offers: [],
  };
  return true;
}

export async function rejectDraft(customerId: string, reason: string): Promise<void> {
  const chat = findChat(customerId);
  if (chat?.status !== "WAITING_APPROVAL") return;
  const change = changeCardFor(chat);
  setChangeRequest(customerId, undefined);
  const card = change?.orderNumber ? null : orderCardFor(chat);
  logSales(chat, "Ditolak sales", `Alasan: ${reason}`);
  chat.status = "REJECTED";
  chat.staleDrafts = [];
  chat.outcomes.push({
    label: chat.label,
    status: "REJECTED",
    reason,
    orderNumber: change?.orderNumber ?? undefined,
    lines: card?.lines.map(({ itemName, quantity }) => ({ itemName, quantity })) ?? [],
    total: card?.total ?? 0,
    closedBy: SALES_NAME,
    closedAt: new Date().toISOString(),
  });
}

export async function sendOwnReply(
  customerId: string,
  messageId: string,
  text: string,
): Promise<void> {
  const chat = findChat(customerId);
  if (chat?.messages.some((message) => message.id === messageId)) return;
  await addSalesReply(customerId, messageId, text);
  // A reply written by sales replaces the draft, but never approves an order.
  if (chat?.status === "WAITING_APPROVAL" && !orderCardFor(chat) && !changeCardFor(chat)) {
    finishReply(chat);
  }
}

export async function sendDraftedText(
  customerId: string,
  messageId: string,
  text: string,
): Promise<void> {
  const chat = findChat(customerId);
  if (!chat) throw new Error("Chat not found");
  if (chat.messages.some((message) => message.id === messageId)) return;
  if (!questionCardFor(chat) && !answerCardFor(chat)) throw new Error("Draft already handled");
  await addSalesReply(customerId, messageId, text);
  finishReply(chat);
}

function finishReply(chat: StoredChat) {
  if (!questionCardFor(chat)) return closeWith(chat, "ANSWERED");
  chat.status = "WAITING_CUSTOMER";
  chat.staleDrafts = [];
}

export async function closeWithoutReply(customerId: string): Promise<void> {
  const chat = findChat(customerId);
  if (!chat) return;
  const replyNeeded = answerCardFor(chat)?.replyNeeded ?? true;
  if (chat.status !== "WAITING_CUSTOMER" && replyNeeded) return;
  logSales(chat, "Ditutup sales", "Tidak ada pesan yang dikirim.");
  closeWith(chat, "NO_REPLY");
}

export async function setChatLabel(customerId: string, label: RequestLabel): Promise<void> {
  const chat = findChat(customerId);
  if (chat?.status !== "WAITING_APPROVAL" || chat.label === label) return;
  chat.label = label;
  chat.staleDrafts = [];
  chat.manualReason = `Dipindahkan oleh ${SALES_NAME}.`;
  logSales(chat, "Jenis chat diubah", `Menjadi ${LABEL_NAMES[label]}.`);
  if (label !== "MANUAL") startAgent(chat);
}

export async function sendOrderReply(
  customerId: string,
  messageId: string,
  body: string,
  offerSkus: string[],
): Promise<void> {
  const chat = findChat(customerId);
  if (!chat) throw new Error("Chat not found");
  if (chat.messages.some((message) => message.id === messageId)) return;
  const reply = orderReplyFor(chat);
  if (!reply) throw new Error("Reply already handled");
  const offers = reply.offers.filter((offer) => offerSkus.includes(offer.sku));
  const text = [body, ...offers.map((offer) => offer.text)].join("\n\n");
  await addSalesReply(customerId, messageId, text);
  for (const offer of offers) {
    addSentOffer(customerId, offer, messageId, reply.orderNumber ?? "pesanan");
  }
  closeOrderReply(chat, "SENT");
}

export async function skipOrderReply(customerId: string): Promise<void> {
  const chat = findChat(customerId);
  if (chat) closeOrderReply(chat, "SKIPPED");
}

function closeOrderReply(chat: StoredChat, status: ReplyStatus) {
  const order = chat.orderReply?.orderNumber && findOrder(chat.orderReply.orderNumber);
  if (order) order.replyStatus = status;
  chat.orderReply = null;
}

function addStaleDraft(chat: StoredChat, reason: string) {
  const order = orderCardFor(chat);
  const question = questionCardFor(chat);
  const answer = answerCardFor(chat);
  const change = changeCardFor(chat);
  if (change) {
    chat.staleDrafts.push({
      id: `${chat.id}-stale-${Date.now()}`,
      title: "Draf perubahan",
      content: change.facts.map(({ value }) => value).join("; ") || "Batal memesan",
      reason,
    });
    return true;
  }
  if (!order && !question && !answer) return false;
  chat.staleDrafts.push({
    id: `${chat.id}-stale-${Date.now()}`,
    title: order ? "Draf pesanan" : question ? "Draf pertanyaan" : "Draf jawaban",
    content: order
      ? `${describeLines(order.lines)}, ${formatRupiah(order.total)}`
      : (question?.question ?? answer?.answer ?? "Data tidak ditemukan"),
    reason,
  });
  return true;
}

function startAgent(chat: StoredChat) {
  chat.status = "PROCESSING";
  chat.draftReadyAt = Date.now() + AGENT_WORK_MS;
  chat.steps.push(...timedSteps(agentCalls(chat), Date.now(), AGENT_WORK_MS));
}

function redoChangeWithNote(customerId: string, request: ChangeRequest, note: string) {
  if (request.type === "WITHDRAW") {
    setChangeRequest(customerId, undefined);
    if (!removeNamedItems(customerId, note)) readFollowUp(customerId, note, undefined);
    return;
  }
  const order = findOrder(request.orderNumber);
  const lines = order && readLineChanges(note, order.lines, listShopTerms(customerId));
  if (lines?.length) setChangeRequest(customerId, { ...request, type: "CHANGE", lines });
}

export async function redoDraftWithNote(customerId: string, note: string): Promise<void> {
  const chat = findChat(customerId);
  if (!chat) return;
  const order = orderCardFor(chat);
  const question = questionCardFor(chat);
  const change = changeCardFor(chat) && getChangeRequest(customerId);
  if (!addStaleDraft(chat, `Diminta ulang oleh ${SALES_NAME}. Catatan: “${note}”`)) return;
  logSales(chat, "Sales meminta agent mengulang", `Catatan: “${note}”`);
  if (change) redoChangeWithNote(customerId, change, note);
  else if (order) redraftWithNote(customerId, note);
  else if (question) {
    if (!redoDoubtWithNote(customerId, note)) redoQuestionWithNote(customerId, note);
  }
  else redoAnswerWithNote(customerId, note);
  startAgent(chat);
}

export async function retryFailedChat(customerId: string): Promise<void> {
  const chat = findChat(customerId);
  if (chat?.status !== "FAILED") return;
  logSales(chat, "Sales memproses ulang", "Chat dibaca lagi dari awal.");
  startAgent(chat);
}

const OPEN_STATUSES: RequestStatus[] = [
  "PROCESSING",
  "WAITING_APPROVAL",
  "WAITING_CUSTOMER",
  "FAILED",
];

// A shop appears in the sales list after its first message.
export function addChat(shop: { id: string; name: string }): StoredChat {
  const chat: StoredChat = {
    ...shop,
    discount: NEW_SHOP_DISCOUNT,
    label: "QUESTION",
    status: "ANSWERED",
    unread: 0,
    messages: [],
    outcomes: [],
    orderReply: null,
    staleDrafts: [],
    draftReadyAt: null,
    manualReason: COMPLAINT_REASON,
    steps: [],
  };
  getStore().push(chat);
  return chat;
}

function addCustomerMessage(chat: StoredChat, messageId: string, text: string) {
  chat.messages.push({
    id: messageId,
    sender: "CUSTOMER",
    text,
    createdAt: new Date().toISOString(),
    deliveryStatus: null,
  });
  chat.unread += 1;
  chat.steps.push(salesStep("Pesan masuk", text, chat.name));
}

// Reads a request to change or cancel. False when the message is about something else.
function readOrderRequest(chat: StoredChat, text: string, open: boolean, forPromotion: boolean) {
  const { id } = chat;
  const terms = listShopTerms(id);
  const current = getChangeRequest(id);
  const hand = (reason: string) => {
    setChangeRequest(id, undefined);
    chat.label = "MANUAL";
    chat.manualReason = reason;
    return true;
  };

  if (current && current.type !== "WITHDRAW") {
    // One request at a time: a new message may complete it, but must never hide it.
    const { orderNumber } = current;
    const order = findOrder(orderNumber);
    if (keepsOrder(text)) {
      return hand(`Pelanggan berubah pikiran tentang ${orderNumber}. Periksa chat sebelum membalas.`);
    }
    const others = listShopOrders(id).filter((other) => other !== order);
    const next = readChangeRequest(text, order ? [order, ...others] : others, null, terms);
    if (next?.type === "MANUAL") return hand(next.reason);
    if (next && next.type !== "WITHDRAW") setChangeRequest(id, next);
    else if (!next) {
      const lines = !forPromotion && order && readLineChanges(text, order.lines, terms);
      if (lines && lines.length) setChangeRequest(id, { type: "CHANGE", orderNumber, lines });
      else if (forPromotion || readRequestedItems(text, terms).length) {
        return hand(`Pelanggan menulis pesanan lain, padahal permintaan untuk ${orderNumber} belum selesai.`);
      }
    }
    return true;
  }

  // "Makasih kak" must not bring back a draft the customer just dropped.
  const resumes =
    forPromotion || /\d|\b(jadi|lanjut|tetap|batal\w*)\b/i.test(text) || readRequestedItems(text, terms).length > 0;
  if (current && !resumes) return true;

  const drafting = open && chat.label === "ORDER";
  const request = readChangeRequest(
    text,
    listShopOrders(id),
    drafting ? "DRAFT" : open ? "OTHER" : null,
    terms,
  );
  setChangeRequest(id, undefined);
  if (!request) return false;
  if (request.type === "MANUAL") return hand(request.reason);
  if (request.type === "WITHDRAW") {
    if (!drafting) {
      thankForInterest(id);
      chat.label = "QUESTION";
    } else if (!removeNamedItems(id, text)) {
      setChangeRequest(id, request);
    }
    return true;
  }
  // An order that was already handled must not come back as a draft.
  setQuestion(id, null);
  forgetPendingItems(id);
  setChangeRequest(id, request);
  chat.label = "ORDER";
  return true;
}

export async function receiveCustomerMessage(
  shop: { id: string; name: string },
  messageId: string,
  text: string,
  promotionId?: string,
): Promise<void> {
  const customerId = shop.id;
  const chat = findChat(customerId) ?? addChat(shop);
  if (chat.messages.some((message) => message.id === messageId)) return;

  const open = OPEN_STATUSES.includes(chat.status);
  const previousMessage = chat.messages.at(-1);
  const promotion = findSentPromotion(
    customerId,
    promotionId
      ? chat.messages.find((message) => message.promotionId === promotionId)?.id
      : previousMessage?.id,
  );
  const promotedSkus = promotion?.items.map(({ sku }) => sku) ?? [];
  const terms = listShopTerms(customerId);
  const aboutOrder =
    refersToOrder(text) &&
    readChangeRequest(text, listShopOrders(customerId), null, terms) !== null;
  const answer =
    promotion && !aboutOrder ? readPromotionAnswer(text, promotedSkus, terms) : null;
  const stopped = isPromotionStop(text);
  const declined = stopped || answer?.type === "DECLINED";
  const accepted = answer?.type === "ACCEPTED";
  const doubtful = isDoubtful(text);
  if (stopped) stopPromotions(customerId, text, chat.name);
  else if (promotion && answer && answer.type !== "QUESTION" && !(doubtful && accepted)) {
    recordAnswer(promotion, answer.type, text, chat.name);
  }
  if (open && declined && (answerCardFor(chat)?.replyNeeded ?? true)) {
    // Saying no to a promotion does not change a request that still needs an answer.
    addCustomerMessage(chat, messageId, text);
    return;
  }
  const lastText = chat.messages.findLast((message) => message.sender === "CUSTOMER")?.text;
  const openItems =
    open && chat.label === "ORDER" ? getOpenItems(customerId, lastText ?? "") : [];
  if (open) addStaleDraft(chat, "Pelanggan mengirim pesan baru.");
  else {
    chat.staleDrafts = [];
    chat.steps = [];
  }
  // Steps of an interrupted run are dropped.
  chat.steps = chat.steps.filter((step) => Date.parse(step.at) <= Date.now());
  addCustomerMessage(chat, messageId, text);
  if (!open) {
    clearPromotionQuestion(customerId);
    forgetPendingItems(customerId);
    setChangeRequest(customerId, undefined);
  }
  if (open && chat.label === "MANUAL") {
    // Sales handles the whole chat, so nothing is drafted.
  } else if (declined) {
    thankForAnswer(customerId, stopped);
    chat.label = "QUESTION";
  } else if (
    (aboutOrder || getChangeRequest(customerId)) &&
    readOrderRequest(chat, text, open, accepted)
  ) {
    // The change card replaces any other draft.
  } else if (accepted) {
    draftPromotionOrder(customerId, promotedSkus, answer.items, openItems);
    chat.label = "ORDER";
  } else if (answer?.type === "QUESTION" && (!open || chat.label === "QUESTION")) {
    setTopic(customerId, { type: answer.about, sku: answer.sku });
    chat.label = "QUESTION";
  } else if (open && chat.label === "ORDER") {
    const result = readPromotionAmount(customerId, text);
    if (!result && !readOrderRequest(chat, text, open, false)) {
      chat.label = readFollowUp(customerId, text, pastOrdersFor(chat)[0]);
    }
    if (result === "WITHDRAWN") {
      withdrawAnswer(customerId, text, chat.name);
      if (!getOpenItems(customerId, "").length) {
        thankForAnswer(customerId);
        chat.label = "QUESTION";
      }
    }
  } else if (!readOrderRequest(chat, text, open, false)) {
    chat.label = readNewRequest(customerId, text, pastOrdersFor(chat)[0]);
    chat.manualReason = COMPLAINT_REASON;
  }
  if (chat.label === "ORDER" && doubtful && !getChangeRequest(customerId)) askWhetherToOrder(customerId);
  startAgent(chat);
}

export function markReadByCustomer(customerId: string) {
  for (const message of findChat(customerId)?.messages ?? []) {
    if (message.sender === "SALES") message.deliveryStatus = "READ";
  }
}

export function getAgentView(customerId: string) {
  const chat = findChat(customerId);
  if (!chat) return { messages: [], orders: [], promotions: [], discountPercent: NEW_SHOP_DISCOUNT };
  let unread = chat.unread;
  const messages = chat.messages.toReversed().map((message): Message => {
    if (message.sender === "SALES") return message;
    const read = unread <= 0;
    unread -= 1;
    return { ...message, deliveryStatus: read ? "READ" : "SENT" };
  });
  return {
    messages: messages.reverse(),
    orders: listShopOrders(customerId)
      .filter((order) => order.orderNumber.startsWith("SO-"))
      .map(
        ({ orderNumber, shippingStatus, lines, discountAmount, total, orderedAt }): AgentOrder => ({
          orderNumber,
          shippingStatus,
          lines: lines.map(({ itemName, quantity, amount }) => ({ itemName, quantity, amount })),
          discountAmount,
          total,
          orderedAt,
        }),
      ),
    promotions: getPromotionStore()
      .filter((promotion) => promotion.customerId === customerId && promotion.sentAt)
      .map((promotion): AgentPromotion => ({
        id: promotion.id,
        status:
          promotion.status === "SENT" ? "OPEN" : promotion.status === "EXPIRED" ? "ENDED" : "ANSWERED",
        validUntil: validUntil(promotion),
      })),
    discountPercent: chat.discount,
  };
}

export async function getOrders(): Promise<{ orders: Order[]; shops: ShopOrderSummary[] }> {
  getStore();
  return { orders: listOrders(), shops: summarizeShops() };
}

export async function changeShipping(
  orderNumber: string,
  status: ShippingStatus,
): Promise<boolean> {
  getStore();
  const order = findOrder(orderNumber);
  if (!order || !moveOrder(order, status)) return false;
  const detail = `${orderNumber}: ${SHIPPING_LABEL[status]}.`;
  logOrder(order, salesStep("Status pengiriman diubah", detail, SALES_NAME));
  return true;
}

export async function cancelOrder(
  orderNumber: string,
  reason: string,
  notifyCustomer: boolean,
): Promise<boolean> {
  getStore();
  const order = findOrder(orderNumber);
  if (!order || !cancel(order, reason)) return false;
  logOrder(
    order,
    salesStep("Pesanan dibatalkan", `${orderNumber}. Alasan: ${reason}`, SALES_NAME),
  );
  const chat = findChat(order.customerId);
  if (!chat) return true;
  if (chat.orderReply?.orderNumber === orderNumber) closeOrderReply(chat, "SKIPPED");
  if (notifyCustomer) {
    order.replyStatus = "SENT";
    await addSalesReply(chat.id, `cancel-${orderNumber}`, cancelledOrderMessage(orderNumber));
  }
  return true;
}

// Null when the order can no longer be changed.
export async function previewOrderChange(
  orderNumber: string,
  lines: OrderChangeLine[],
): Promise<OrderChangePreview | null> {
  getStore();
  const order = findOrder(orderNumber);
  return order ? previewChange(order, lines) : null;
}

export async function changeOrder(
  orderNumber: string,
  lines: OrderChangeLine[],
  expectedTotal: number,
  notifyCustomer: boolean,
): Promise<boolean> {
  getStore();
  const order = findOrder(orderNumber);
  if (!order || !change(order, lines, expectedTotal)) return false;
  const detail = `${orderNumber}: ${describeLines(order.lines)}.`;
  logOrder(
    order,
    salesStep("Pesanan diubah", detail, SALES_NAME),
    toolStep(["lock_stock", 100, "Stok disesuaikan dengan jumlah baru."], Date.now()),
  );
  const chat = findChat(order.customerId);
  if (!chat) return true;
  const message = changedOrderMessage(order);
  if (chat.orderReply?.orderNumber === orderNumber) {
    chat.orderReply = notifyCustomer
      ? null
      : { ...chat.orderReply, body: message, orderTotal: order.total };
  }
  if (notifyCustomer) {
    order.replyStatus = "SENT";
    await addSalesReply(chat.id, crypto.randomUUID(), message);
  }
  return true;
}

export function listShops() {
  return getStore().map(({ id, name, discount, status, messages }) => ({
    id,
    name,
    discount,
    hasOpenRequest: OPEN_STATUSES.includes(status),
    messages,
  }));
}

export function addPromotionMessage(
  customerId: string,
  promotionId: string,
  messageId: string,
  text: string,
) {
  const chat = findChat(customerId);
  if (!chat) throw new Error("Chat not found");
  chat.messages.push({
    id: messageId,
    sender: "SALES",
    text,
    createdAt: new Date().toISOString(),
    deliveryStatus: "SENT",
    promotionId,
  });
}
