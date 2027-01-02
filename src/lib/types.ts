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
  // Sales messages and messages shown to the customer have one.
  deliveryStatus: DeliveryStatus | null;
  promotionId?: string;
};

export type ChatSummary = {
  customerId: string;
  customerName: string;
  channel: Channel;
  label: RequestLabel;
  status: RequestStatus;
  unreadCount: number;
  orderCount: number;
  lastMessage: Message;
};

export type Conversation = {
  customerId: string;
  customerName: string;
  discountPercent: number;
  unreadCount: number;
  status: RequestStatus;
  messages: Message[];
  staleDrafts: StaleDraft[];
  orderCard: OrderCard | null;
  questionCard: QuestionCard | null;
  answerCard: AnswerCard | null;
  changeCard: ChangeCard | null;
  // Why sales must handle the chat without a draft.
  manualReason: string | null;
  outcomes: OrderOutcome[];
  orderReply: OrderReply | null;
  steps: ProcessStep[];
  pastOrders: PastOrder[];
};

export type StockWarning =
  | { type: "OUT_OF_STOCK"; requested: number }
  | { type: "LOW_STOCK"; requested: number; available: number }
  | { type: "SHARED_STOCK"; customerName: string; quantity: number; remaining: number };

export type OrderCardLine = {
  id: string;
  sku: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  // Before the offer discount.
  amount: number;
  offerDiscount: { percent: number; amount: number } | null;
  freeStock: number;
  // Empty for items added by sales.
  customerWords: string | null;
  learnedTerm: string | null;
  warnings: StockWarning[];
};

export type OrderCardOffer = {
  sku: string;
  itemName: string;
  discountPercent: number;
  reason: string;
  daysInWarehouse: number;
  validUntil: string;
  unitPrice: number;
  offerPrice: number;
};

export type ItemOption = { sku: string; itemName: string; freeStock: number };

export type OrderCard = {
  // Approval is refused when the card no longer matches this value.
  revision: string;
  lines: OrderCardLine[];
  note: string | null;
  subtotal: number;
  discountAmount: number;
  total: number;
  offers: OrderCardOffer[];
  termToRemember: { term: string; productName: string } | null;
  // Choices and limits for the edit form.
  itemOptions: ItemOption[];
  maxOfferPercent: number;
  // True when a discount from a promotion is used.
  fromPromotion: boolean;
};

export type OrderEdit = {
  lines: { id: string; sku: string; quantity: number }[];
  offers: { sku: string; percent: number }[];
  note: string;
};

export type ShippingStatus = "PREPARING" | "SHIPPED" | "RECEIVED" | "CANCELLED";

export type OrderOutcome = {
  label: RequestLabel;
  lines: { itemName: string; quantity: number }[];
  total: number;
  closedBy: string;
  closedAt: string;
} & (
  | { status: "APPROVED"; orderNumber: string; shippingStatus: ShippingStatus }
  | { status: "CHANGED" | "CANCELLED"; orderNumber: string }
  // The order number is set when sales refuses to change or cancel that order.
  | { status: "REJECTED"; reason: string; orderNumber?: string }
  | { status: "ANSWERED" | "NO_REPLY" }
);

export type StaleDraft = {
  id: string;
  title: string;
  content: string;
  reason: string;
};

export type Fact = { label: string; value: string; source: string };

export type QuestionCard = {
  unclear: string[];
  question: string;
  // Set when the customer may not want to order yet.
  doubt?: { facts: Fact[] };
};

export type AnswerCard = {
  title: string;
  facts: Fact[];
  missing: string | null;
  // Null when the system has no data to answer with.
  answer: string | null;
  replyNeeded: boolean;
};

export type ChangeCard = {
  // WITHDRAW closes a draft that was never approved.
  type: "CANCEL" | "CHANGE" | "WITHDRAW";
  orderNumber: string | null;
  facts: Fact[];
  total: number;
  // Why the request can not be approved now.
  blockedReason: string | null;
  // Approval is refused when the card no longer matches this value.
  revision: string;
};

export type OrderReply = {
  // Missing for a question or an answer that sales edits.
  orderNumber?: string;
  body: string;
  orderTotal: number;
  offers: {
    sku: string;
    itemName: string;
    discountPercent: number;
    reason: string;
    text: string;
  }[];
};

export type ProcessStep = {
  id: string;
  title: string;
  detail: string;
  actor: string;
  // Null for decisions made by sales.
  tool: string | null;
  durationMs: number | null;
  failed: boolean;
  at: string;
};

export type PastOrder = {
  orderNumber: string;
  lines: { itemName: string; quantity: number }[];
  total: number;
  shippingStatus: ShippingStatus;
  orderedAt: string;
};

export type Seller = {
  id: string;
  name: string;
  goods: string;
  city: string;
  color: string;
};

export type SellerSummary = Seller & {
  lastMessage: Message | null;
  unreadCount: number;
};

export type AgentOrder = {
  orderNumber: string;
  shippingStatus: ShippingStatus;
  lines: { itemName: string; quantity: number; amount: number }[];
  discountAmount: number;
  total: number;
  orderedAt: string;
};

export type AgentConversation = {
  seller: Seller;
  shopName: string;
  discountPercent: number;
  unreadCount: number;
  messages: Message[];
  orders: AgentOrder[];
  promotions: AgentPromotion[];
};

export type AgentPromotion = { id: string; status: "OPEN" | "ANSWERED" | "ENDED"; validUntil: string };

export type OrderLine = {
  sku: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  offerPercent: number;
  offerDiscount: number;
  // After the offer discount.
  amount: number;
};

// The message that confirms the order to the customer.
export type ReplyStatus = "SENT" | "PENDING" | "SKIPPED";

export type Order = {
  orderNumber: string;
  customerId: string;
  customerName: string;
  channel: Channel;
  lines: OrderLine[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  total: number;
  note: string | null;
  shippingStatus: ShippingStatus;
  shippedAt: string | null;
  receivedAt: string | null;
  cancelReason: string | null;
  orderedAt: string;
  approvedBy: string;
  replyStatus: ReplyStatus;
  steps: ProcessStep[];
};

export type ShopOrderSummary = {
  customerId: string;
  customerName: string;
  discountPercent: number;
  orderCount: number;
  lastOrderedAt: string;
  // Cancelled orders are left out of the amounts.
  total: number;
  shopDiscountTotal: number;
  offerDiscountTotal: number;
};

export type OrderChangeLine = { sku: string; quantity: number };

export type OrderChangePreview = {
  // Counts the stock this order already holds as free.
  itemOptions: ItemOption[];
  // Null when there is not enough stock for the change.
  order: Order | null;
};

export type PromotionStatus =
  | "PROPOSED"
  | "REJECTED_BY_SALES"
  | "SENT"
  | "SEND_FAILED"
  | "ACCEPTED"
  | "DECLINED"
  | "USED"
  | "EXPIRED";

export type PromotionDraftItem = { sku: string; discountPercent: number };

export type PromotionItem = PromotionDraftItem & {
  itemName: string;
  unitPrice: number;
  offerPrice: number;
  onHand: number;
  freeStock: number;
  daysInWarehouse: number;
};

export type Promotion = {
  id: string;
  customerId: string;
  customerName: string;
  items: PromotionItem[];
  reason: string;
  status: PromotionStatus;
  // Null until the message is sent.
  validUntil: string | null;
  // Exactly what the customer gets or got.
  message: string;
  sentAt: string | null;
  deliveryStatus: DeliveryStatus | null;
  answer: string | null;
  note: string | null;
  // Sent inside the reply for an order, not as a message of its own.
  sentWithReply: boolean;
  blockedReason: "OPTED_OUT" | "OUT_OF_STOCK" | null;
  steps: ProcessStep[];
};

export type PromotionShop = {
  id: string;
  name: string;
  acceptsPromotions: boolean;
  // Items that are already in an open promotion for this shop.
  openItems: { sku: string; promotionId: string }[];
};

export type PromotionProduct = Omit<PromotionItem, "discountPercent" | "offerPrice">;

// A shop or product that is typed by name is added together with the promotion.
export type NewPromotion = {
  shop: { id: string } | { name: string; phone: string };
  product?: { sku: string; productName: string; variant: string; price: number; quantity: number };
  items: PromotionDraftItem[];
};

export type NewPromotionProblem =
  | "CHANGED"
  | "SHOP_TAKEN"
  | "PHONE_TAKEN"
  | "SKU_TAKEN"
  | "NAME_TAKEN";

export type PromotionSearch = { running: boolean; foundCount: number };

export type StockStatus = "EMPTY" | "OLD" | "LOW" | "SAFE";

export type StockItem = {
  sku: string;
  name: string;
  productName: string;
  variant: string;
  price: number;
  onHand: number;
  locked: number;
  freeStock: number;
  // The part of the free stock that has been in the warehouse too long.
  oldFreeStock: number;
  daysInWarehouse: number;
  status: StockStatus;
};

export type NewProduct = {
  sku: string;
  productName: string;
  variant: string;
  price: number;
  quantity: number;
};

export type StockChangeResult =
  | "SAVED"
  | "CHANGED"
  | "SKU_TAKEN"
  | "NAME_TAKEN"
  | "BELOW_LOCKED";

export type PromotionConsent = { accepts: boolean; source: string; recordedAt: string };

export type LearnedTerm = {
  id: string;
  customerId: string;
  customerName: string;
  term: string;
  productName: string;
  // Terms for products that are not in stock are kept but not used.
  inStock: boolean;
  source: "LEARNED" | "MANUAL";
  savedAt: string;
};

export type ShopConsent = {
  customerId: string;
  customerName: string;
  accepts: boolean;
  consent: PromotionConsent | null;
};

export type CustomerSummary = {
  id: string;
  name: string;
  orderCount: number;
  lastOrderedAt: string | null;
};

export type CustomerTrait = { label: string; value: string; detail: string };

export type Customer = {
  id: string;
  name: string;
  discountPercent: number;
  // Null when the shop has no account for the agent website.
  phone: string | null;
  // A number given by sales before the shop has an account.
  contactPhone: string | null;
  acceptsPromotions: boolean;
  // Null while the shop never changed it.
  consent: PromotionConsent | null;
  orders: Order[];
  traits: CustomerTrait[];
  offers: (PromotionItem & { validUntil: string })[];
};
