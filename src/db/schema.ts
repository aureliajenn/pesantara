import { sql, type SQL } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import type { CardContent, ShippedBatch } from "./types";

// Spesifikasi bagian 9. Uang disimpan sebagai rupiah bulat, waktu dalam UTC.
// Kunci utama selalu `id`, karena SKU dan nomor pesanan yang sama muncul di setiap salinan demo.

const id = () => uuid().primaryKey().defaultRandom();
const time = () => timestamp({ withTimezone: true });
const createdAt = () => time().notNull().defaultNow();

// Menghapus satu workspace ikut menghapus semua datanya.
const workspaceId = () =>
  uuid()
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" });

const oneOf = (column: AnyPgColumn, values: readonly string[]): SQL =>
  sql`${column} in (${sql.raw(values.map((value) => `'${value}'`).join(", "))})`;

const WORKSPACE_TYPES = ["TEAM", "DEMO"] as const;
const CONSENTS = ["YES", "NO"] as const;
const PRODUCT_CHANGE_TYPES = ["CREATE", "ADD", "EDIT"] as const;
const CHANNELS = ["WEB", "WHATSAPP"] as const;
const LABELS = ["ORDER", "QUESTION", "MANUAL"] as const;
const OPEN_STATUSES = ["PROCESSING", "WAITING_APPROVAL", "WAITING_CUSTOMER", "FAILED"] as const;
const REQUEST_STATUSES = [...OPEN_STATUSES, "COMPLETED", "ANSWERED", "NO_REPLY", "REJECTED"] as const;
const SENDERS = ["CUSTOMER", "SALES"] as const;
const DELIVERY_STATUSES = ["PENDING", "SENT", "READ", "FAILED"] as const;
const CARD_TYPES = ["QUESTION", "ANSWER", "ORDER", "ORDER_CHANGE"] as const;
const CARD_STATUSES = ["PENDING", "APPROVED", "REJECTED", "OUTDATED"] as const;
const SHIPPING_STATUSES = ["PREPARING", "SHIPPED", "RECEIVED", "CANCELLED"] as const;
const PROMOTION_SOURCES = ["ORDER_REPLY", "AI", "SALES"] as const;
const PROMOTION_STATUSES = [
  "PROPOSED",
  "REJECTED_BY_SALES",
  "SENT",
  "SEND_FAILED",
  "ACCEPTED",
  "DECLINED",
  "USED",
  "EXPIRED",
] as const;
const TERM_SOURCES = ["LEARNED", "MANUAL"] as const;
const RUN_TYPES = ["CHAT", "PROMOTION"] as const;
const RUN_STATUSES = ["RUNNING", "SUCCEEDED", "FAILED", "CANCELLED"] as const;
const STEP_TYPES = ["PLAN", "TOOL", "ERROR", "APPROVAL"] as const;

export const workspaces = pgTable(
  "workspaces",
  {
    id: id(),
    type: text({ enum: WORKSPACE_TYPES }).notNull(),
    // Nomor untuk pesanan SO berikutnya.
    nextOrderNumber: integer().notNull().default(1),
    createdAt: createdAt(),
    lastUsedAt: createdAt(),
  },
  (t) => [
    uniqueIndex("workspaces_one_team").on(t.type).where(sql`${t.type} = 'TEAM'`),
    check("workspaces_type", oneOf(t.type, WORKSPACE_TYPES)),
  ],
);

export const companies = pgTable(
  "companies",
  {
    id: id(),
    workspaceId: workspaceId(),
    name: text().notNull(),
    logoColor: text().notNull(),
    city: text().notNull(),
    goodsType: text().notNull(),
  },
  (t) => [unique().on(t.workspaceId, t.name)],
);

export const settings = pgTable(
  "settings",
  {
    id: id(),
    workspaceId: workspaceId(),
    companyId: uuid().notNull().unique().references(() => companies.id),
    requiredAttributes: jsonb().$type<string[]>().notNull().default([]),
    oldStockDays: integer().notNull().default(180),
    lowStockLimit: integer().notNull().default(12),
    maxOfferDiscount: integer().notNull().default(15),
    offerValidDays: integer().notNull().default(7),
    newCustomerDiscount: integer().notNull().default(3),
  },
  (t) => [
    index().on(t.workspaceId),
    check("settings_max_offer", sql`${t.maxOfferDiscount} between 0 and 100`),
  ],
);

export const salesUsers = pgTable(
  "sales_users",
  {
    id: id(),
    workspaceId: workspaceId(),
    companyId: uuid().notNull().references(() => companies.id),
    name: text().notNull(),
    email: text().notNull(),
    passwordHash: text().notNull(),
  },
  (t) => [
    unique().on(t.workspaceId, t.email),
    check("sales_users_email_lowercase", sql`${t.email} = lower(${t.email})`),
  ],
);

export const agents = pgTable(
  "agents",
  {
    id: id(),
    workspaceId: workspaceId(),
    shopName: text().notNull(),
    // Hanya angka, misalnya 081200000001.
    phone: text().notNull(),
    passwordHash: text().notNull(),
    createdAt: createdAt(),
  },
  (t) => [unique().on(t.workspaceId, t.phone)],
);

export const customers = pgTable(
  "customers",
  {
    id: id(),
    workspaceId: workspaceId(),
    companyId: uuid().notNull().references(() => companies.id),
    // Kosong jika toko belum memiliki akun web agen.
    agentId: uuid().references(() => agents.id),
    name: text().notNull(),
    discountPercent: integer().notNull(),
    promoConsent: text({ enum: CONSENTS }).notNull().default("YES"),
    consentAt: time(),
    consentSource: text(),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.workspaceId),
    unique().on(t.companyId, t.agentId),
    check("customers_discount", sql`${t.discountPercent} between 0 and 100`),
    check("customers_consent", oneOf(t.promoConsent, CONSENTS)),
  ],
);

export const products = pgTable(
  "products",
  {
    id: id(),
    workspaceId: workspaceId(),
    companyId: uuid().notNull().references(() => companies.id),
    name: text().notNull(),
    type: text().notNull().default(""),
    description: text().notNull().default(""),
    active: boolean().notNull().default(true),
  },
  (t) => [index().on(t.workspaceId), unique().on(t.companyId, t.name)],
);

export const variants = pgTable(
  "variants",
  {
    id: id(),
    workspaceId: workspaceId(),
    productId: uuid().notNull().references(() => products.id),
    sku: text().notNull(),
    name: text().notNull(),
    attributes: jsonb().$type<Record<string, string>>().notNull().default({}),
    unitPrice: integer().notNull(),
  },
  (t) => [
    unique().on(t.workspaceId, t.sku),
    unique().on(t.productId, t.name),
    check("variants_price", sql`${t.unitPrice} > 0`),
  ],
);

export const stock = pgTable(
  "stock",
  {
    id: id(),
    workspaceId: workspaceId(),
    variantId: uuid().notNull().unique().references(() => variants.id),
    // Selalu sama dengan jumlah quantity_left semua batch. Ubah keduanya dalam satu transaksi.
    onHand: integer().notNull().default(0),
    locked: integer().notNull().default(0),
  },
  (t) => [
    index().on(t.workspaceId),
    check("stock_locked", sql`${t.locked} >= 0 and ${t.locked} <= ${t.onHand}`),
  ],
);

export const stockBatches = pgTable(
  "stock_batches",
  {
    id: id(),
    workspaceId: workspaceId(),
    variantId: uuid().notNull().references(() => variants.id),
    quantityLeft: integer().notNull(),
    arrivedAt: time().notNull(),
  },
  (t) => [
    index().on(t.workspaceId),
    index().on(t.variantId, t.arrivedAt),
    check("stock_batches_quantity", sql`${t.quantityLeft} >= 0`),
  ],
);

export const productChanges = pgTable(
  "product_changes",
  {
    id: id(),
    workspaceId: workspaceId(),
    variantId: uuid().notNull().references(() => variants.id),
    type: text({ enum: PRODUCT_CHANGE_TYPES }).notNull(),
    oldQuantity: integer(),
    newQuantity: integer().notNull(),
    oldPrice: integer(),
    newPrice: integer().notNull(),
    changedBy: uuid().notNull().references(() => salesUsers.id),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.workspaceId),
    index().on(t.variantId),
    check("product_changes_type", oneOf(t.type, PRODUCT_CHANGE_TYPES)),
  ],
);

export const requests = pgTable(
  "requests",
  {
    id: id(),
    workspaceId: workspaceId(),
    customerId: uuid().notNull().references(() => customers.id),
    channel: text({ enum: CHANNELS }).notNull().default("WEB"),
    // Kosong sampai AI selesai memberi label.
    label: text({ enum: LABELS }),
    status: text({ enum: REQUEST_STATUSES }).notNull().default("PROCESSING"),
    version: integer().notNull().default(1),
    unsure: boolean().notNull().default(false),
    promotionId: uuid().references((): AnyPgColumn => promotions.id),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.workspaceId),
    index().on(t.customerId),
    uniqueIndex("requests_one_open").on(t.customerId).where(oneOf(t.status, OPEN_STATUSES)),
    check("requests_channel", oneOf(t.channel, CHANNELS)),
    check("requests_label", oneOf(t.label, LABELS)),
    check("requests_status", oneOf(t.status, REQUEST_STATUSES)),
  ],
);

export const messages = pgTable(
  "messages",
  {
    // Boleh dikirim dari browser, sehingga "Kirim ulang" tidak membuat pesan ganda.
    id: id(),
    workspaceId: workspaceId(),
    customerId: uuid().notNull().references(() => customers.id),
    requestId: uuid().references(() => requests.id),
    sender: text({ enum: SENDERS }).notNull(),
    text: text().notNull(),
    // Hanya untuk WhatsApp, unik di semua workspace.
    externalId: text().unique(),
    deliveryStatus: text({ enum: DELIVERY_STATUSES }).notNull().default("SENT"),
    readBySalesAt: time(),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.workspaceId),
    index().on(t.customerId, t.createdAt),
    check("messages_sender", oneOf(t.sender, SENDERS)),
    check("messages_delivery", oneOf(t.deliveryStatus, DELIVERY_STATUSES)),
  ],
);

export const cards = pgTable(
  "cards",
  {
    id: id(),
    workspaceId: workspaceId(),
    requestId: uuid().notNull().references(() => requests.id),
    // Kartu usang jika nilainya lebih kecil dari requests.version.
    requestVersion: integer().notNull(),
    type: text({ enum: CARD_TYPES }).notNull(),
    content: jsonb().$type<CardContent>().notNull(),
    status: text({ enum: CARD_STATUSES }).notNull().default("PENDING"),
    // Sales yang menyetujui.
    approvedBy: uuid().references(() => salesUsers.id),
    approvedAt: time(),
    rejectReason: text(),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.workspaceId),
    index().on(t.requestId),
    uniqueIndex("cards_one_pending").on(t.requestId).where(sql`${t.status} = 'PENDING'`),
    check("cards_type", oneOf(t.type, CARD_TYPES)),
    check("cards_status", oneOf(t.status, CARD_STATUSES)),
    check("cards_reject_reason", sql`${t.status} <> 'REJECTED' or ${t.rejectReason} <> ''`),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: id(),
    workspaceId: workspaceId(),
    orderNumber: text().notNull(),
    // Kosong untuk riwayat dari sebelum sistem dipakai.
    requestId: uuid().unique().references(() => requests.id),
    customerId: uuid().notNull().references(() => customers.id),
    subtotal: integer().notNull(),
    discountPercent: integer().notNull(),
    discount: integer().notNull(),
    total: integer().notNull(),
    note: text(),
    deliveryStatus: text({ enum: SHIPPING_STATUSES }).notNull().default("PREPARING"),
    shippedAt: time(),
    receivedAt: time(),
    cancelReason: text(),
    approvedBy: uuid().notNull().references(() => salesUsers.id),
    createdAt: createdAt(),
  },
  (t) => [
    unique().on(t.workspaceId, t.orderNumber),
    index().on(t.customerId, t.createdAt),
    check("orders_total", sql`${t.total} = ${t.subtotal} - ${t.discount} and ${t.total} >= 0`),
    check("orders_delivery", oneOf(t.deliveryStatus, SHIPPING_STATUSES)),
    check("orders_cancel_reason", sql`${t.deliveryStatus} <> 'CANCELLED' or ${t.cancelReason} <> ''`),
  ],
);

export const orderLines = pgTable(
  "order_lines",
  {
    id: id(),
    workspaceId: workspaceId(),
    orderId: uuid().notNull().references(() => orders.id),
    variantId: uuid().notNull().references(() => variants.id),
    quantity: integer().notNull(),
    // Harga saat disetujui, tidak ikut berubah bersama harga di Stok.
    unitPrice: integer().notNull(),
    offerPercent: integer().notNull().default(0),
    offerDiscount: integer().notNull().default(0),
    lineTotal: integer().notNull(),
    shippedBatches: jsonb().$type<ShippedBatch[]>(),
  },
  (t) => [
    index().on(t.workspaceId),
    unique().on(t.orderId, t.variantId),
    check("order_lines_quantity", sql`${t.quantity} > 0`),
    check(
      "order_lines_total",
      sql`${t.lineTotal} = ${t.quantity} * ${t.unitPrice} - ${t.offerDiscount} and ${t.lineTotal} >= 0`,
    ),
  ],
);

export const promotions = pgTable(
  "promotions",
  {
    id: id(),
    workspaceId: workspaceId(),
    customerId: uuid().notNull().references(() => customers.id),
    source: text({ enum: PROMOTION_SOURCES }).notNull(),
    runId: uuid().references((): AnyPgColumn => agentRuns.id),
    cardId: uuid().references(() => cards.id),
    // Pesan yang membawa promosi. Satu balasan pesanan dapat membawa dua penawaran.
    messageId: uuid().references(() => messages.id),
    reason: text().notNull(),
    message: text().notNull(),
    status: text({ enum: PROMOTION_STATUSES }).notNull().default("PROPOSED"),
    deliveryStatus: text({ enum: DELIVERY_STATUSES }),
    approvedBy: uuid().references(() => salesUsers.id),
    rejectReason: text(),
    answer: text(),
    sentAt: time(),
    // Kosong sampai pesannya berhasil terkirim.
    validUntil: time(),
    orderId: uuid().references(() => orders.id),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.workspaceId),
    index().on(t.customerId),
    index().on(t.messageId),
    check("promotions_source", oneOf(t.source, PROMOTION_SOURCES)),
    check("promotions_status", oneOf(t.status, PROMOTION_STATUSES)),
    check("promotions_delivery", oneOf(t.deliveryStatus, DELIVERY_STATUSES)),
    check(
      "promotions_valid_until",
      sql`${t.status} <> 'SENT' or ${t.deliveryStatus} = 'PENDING' or ${t.validUntil} is not null`,
    ),
    check(
      "promotions_reject_reason",
      sql`${t.status} <> 'REJECTED_BY_SALES' or ${t.rejectReason} <> ''`,
    ),
  ],
);

export const promotionItems = pgTable(
  "promotion_items",
  {
    id: id(),
    workspaceId: workspaceId(),
    promotionId: uuid().notNull().references(() => promotions.id),
    variantId: uuid().notNull().references(() => variants.id),
    discountPercent: integer().notNull(),
  },
  (t) => [
    index().on(t.workspaceId),
    unique().on(t.promotionId, t.variantId),
    check("promotion_items_discount", sql`${t.discountPercent} between 0 and 100`),
  ],
);

export const learnedTerms = pgTable(
  "learned_terms",
  {
    id: id(),
    workspaceId: workspaceId(),
    customerId: uuid().notNull().references(() => customers.id),
    // Huruf kecil dengan satu spasi antarkata.
    term: text().notNull(),
    // Kosong jika barangnya belum ada di Stok.
    productId: uuid().references(() => products.id),
    productName: text().notNull(),
    source: text({ enum: TERM_SOURCES }).notNull(),
    createdBy: uuid().notNull().references(() => salesUsers.id),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.workspaceId),
    unique().on(t.customerId, t.term),
    check("learned_terms_source", oneOf(t.source, TERM_SOURCES)),
    check("learned_terms_lowercase", sql`${t.term} = lower(${t.term})`),
  ],
);

export const agentRuns = pgTable(
  "agent_runs",
  {
    id: id(),
    workspaceId: workspaceId(),
    companyId: uuid().notNull().references(() => companies.id),
    type: text({ enum: RUN_TYPES }).notNull(),
    requestId: uuid().references(() => requests.id),
    requestVersion: integer(),
    status: text({ enum: RUN_STATUSES }).notNull().default("RUNNING"),
    startedAt: createdAt(),
    finishedAt: time(),
  },
  (t) => [
    index().on(t.workspaceId),
    index().on(t.requestId),
    // Satu pemeriksaan promosi pada satu waktu untuk setiap penjual (F03 aturan 18).
    uniqueIndex("agent_runs_one_promotion_check")
      .on(t.companyId)
      .where(sql`${t.type} = 'PROMOTION' and ${t.status} = 'RUNNING'`),
    check("agent_runs_type", oneOf(t.type, RUN_TYPES)),
    check("agent_runs_status", oneOf(t.status, RUN_STATUSES)),
    check("agent_runs_request", sql`(${t.type} = 'CHAT') = (${t.requestId} is not null)`),
  ],
);

export const agentSteps = pgTable(
  "agent_steps",
  {
    id: id(),
    workspaceId: workspaceId(),
    runId: uuid().notNull().references(() => agentRuns.id),
    agent: text().notNull(),
    type: text({ enum: STEP_TYPES }).notNull(),
    tool: text(),
    // Ringkasan yang dibaca sales di "Lihat proses".
    detail: text().notNull().default(""),
    input: jsonb(),
    output: jsonb(),
    durationMs: integer(),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.workspaceId),
    index().on(t.runId, t.createdAt),
    check("agent_steps_type", oneOf(t.type, STEP_TYPES)),
  ],
);
