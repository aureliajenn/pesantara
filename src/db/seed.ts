import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { calculateLine, calculateTotals } from "@/pricing/calculate";
import { checkStockAndPrice } from "@/pricing/quote";
import { addDays, daysSince, fullItemName, promotionMessage } from "@/pricing/text";
import type { Database } from "./client";
import { hashPassword } from "./password";
import * as t from "./schema";
import {
  CHATS,
  COMPANIES,
  NEXT_ORDER_NUMBER,
  ORDERS,
  OTHER_CHATS,
  PRODUCTS,
  PROMOTIONS,
  SALES_NAME,
  SHOPS,
  TERMS,
  VARIANTS,
  type SeedCard,
  type SeedMessage,
  type SeedOrderCard,
} from "./seed-data";
import type { CardContent } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const OFFER_VALID_DAYS = 7;

export type SeedAccounts = {
  salesEmail: string;
  salesPassword: string;
  shopPassword: string;
  // Diikuti nomor urut toko, 1 sampai 5.
  shopPhonePrefix: string;
};

// Akun contoh yang memang ditulis di README. Akun data tim diatur lewat .env.local.
export const DEMO_ACCOUNTS: SeedAccounts = {
  salesEmail: "rani@contoh.test",
  salesPassword: "contoh-saja",
  shopPassword: "contoh-saja",
  shopPhonePrefix: "08120000000",
};

function find<Value>(map: Map<string, Value>, key: string): Value {
  const value = map.get(key);
  if (value === undefined) throw new Error(`Data contoh tidak lengkap: ${key}`);
  return value;
}

// Membuat satu workspace berisi data contoh. Seluruhnya berhasil atau seluruhnya batal.
export async function seedWorkspace(
  db: Database,
  type: "TEAM" | "DEMO",
  accounts: SeedAccounts = DEMO_ACCOUNTS,
) {
  const [salesPasswordHash, shopPasswordHash] = await Promise.all([
    hashPassword(accounts.salesPassword),
    hashPassword(accounts.shopPassword),
  ]);

  return db.transaction(async (tx) => {
    const now = new Date();
    const daysAgo = (days: number) => new Date(now.getTime() - days * DAY_MS);
    const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * MINUTE_MS);

    const [{ id: workspaceId }] = await tx
      .insert(t.workspaces)
      .values({ type, nextOrderNumber: NEXT_ORDER_NUMBER })
      .returning({ id: t.workspaces.id });

    // Id dibuat di sini agar semua baris dapat saling merujuk tanpa kueri tambahan.
    const companyIds = new Map(COMPANIES.map(({ key }) => [key, randomUUID()]));
    const companyId = find(companyIds, "griya");
    await tx.insert(t.companies).values(
      COMPANIES.map(({ key, ...company }) => ({
        id: find(companyIds, key),
        workspaceId,
        ...company,
      })),
    );
    await tx.insert(t.settings).values(
      COMPANIES.map(({ key }) => ({
        workspaceId,
        companyId: find(companyIds, key),
        requiredAttributes: key === "griya" ? ["ukuran"] : [],
      })),
    );

    const salesId = randomUUID();
    await tx.insert(t.salesUsers).values({
      id: salesId,
      workspaceId,
      companyId,
      name: SALES_NAME,
      email: accounts.salesEmail.toLowerCase(),
      passwordHash: salesPasswordHash,
    });

    const agents = SHOPS.filter((shop) => shop.hasAccount).map((shop, index) => ({
      id: randomUUID(),
      workspaceId,
      shopName: shop.name,
      phone: `${accounts.shopPhonePrefix}${index + 1}`,
      passwordHash: shopPasswordHash,
    }));
    await tx.insert(t.agents).values(agents);
    const agentIds = new Map(agents.map(({ shopName, id }) => [shopName, id]));

    const customers = new Map(SHOPS.map((shop) => [shop.name, { ...shop, id: randomUUID() }]));
    await tx.insert(t.customers).values(
      [...customers.values()].map(({ id, name, discount }) => ({
        id,
        workspaceId,
        companyId,
        agentId: agentIds.get(name) ?? null,
        name,
        discountPercent: discount,
        createdAt: daysAgo(120),
      })),
    );

    const productIds = new Map(PRODUCTS.map(({ name }) => [name, randomUUID()]));
    await tx.insert(t.products).values(
      PRODUCTS.map((product) => ({
        id: find(productIds, product.name),
        workspaceId,
        companyId,
        ...product,
      })),
    );

    const variants = new Map(
      VARIANTS.map((variant) => [
        variant.sku,
        {
          ...variant,
          id: randomUUID(),
          itemName: fullItemName(variant.product, variant.name),
          onHand: variant.batches.reduce((sum, [quantity]) => sum + quantity, 0),
        },
      ]),
    );
    await tx.insert(t.variants).values(
      [...variants.values()].map(({ id, sku, product, name, size, price }) => ({
        id,
        workspaceId,
        productId: find(productIds, product),
        sku,
        name,
        attributes: { ukuran: name === size ? size : `${name} ${size}` },
        unitPrice: price,
      })),
    );
    await tx.insert(t.stock).values(
      [...variants.values()].map(({ id, onHand, locked }) => ({
        workspaceId,
        variantId: id,
        onHand,
        locked,
      })),
    );
    await tx.insert(t.stockBatches).values(
      [...variants.values()].flatMap(({ id, batches }) =>
        batches.map(([quantityLeft, age]) => ({
          workspaceId,
          variantId: id,
          quantityLeft,
          arrivedAt: daysAgo(age),
        })),
      ),
    );

    // Permintaan, pesan, dan kartu.
    const requestIds = new Map(CHATS.map(({ shop }) => [shop, randomUUID()]));
    const message = (customerId: string, [sender, minutes, text]: SeedMessage) => ({
      id: randomUUID() as string,
      workspaceId,
      customerId,
      sender: sender === "customer" ? ("CUSTOMER" as const) : ("SALES" as const),
      text,
      deliveryStatus: "READ" as const,
      createdAt: minutesAgo(minutes),
      readBySalesAt: sender === "customer" ? minutesAgo(minutes) : null,
      requestId: null as string | null,
    });

    const ctx = { workspaceId, companyId };
    const quoteFor = (shop: string, card: SeedOrderCard) =>
      checkStockAndPrice(
        ctx,
        find(customers, shop).id,
        card.lines.map(({ quantity, ...line }) => ({
          ...line,
          requestedQty: quantity,
          proposedQty: quantity,
        })),
        tx,
      );
    const contentOf = async (shop: string, card: SeedCard): Promise<CardContent> => {
      if (card.type !== "ORDER") return card;
      return {
        type: "ORDER",
        quote: await quoteFor(shop, card),
        offers: (card.offers ?? []).map((offer) => ({
          ...offer,
          daysInStock: daysSince(daysAgo(find(variants, offer.sku).batches[0][1]), now),
        })),
        termSuggestions: card.term
          ? [{ term: card.term.term, productId: find(productIds, card.term.product) }]
          : [],
      };
    };

    await tx.insert(t.requests).values(
      CHATS.map(({ shop, label, status, messages }) => ({
        id: find(requestIds, shop),
        workspaceId,
        customerId: find(customers, shop).id,
        label,
        status,
        version: messages.filter(([sender]) => sender === "customer").length,
        createdAt: minutesAgo(messages[0][1]),
      })),
    );

    for (const { shop, status, messages, card, rejectReason } of CHATS) {
      if (!card) continue;
      const lastMinutes = messages.findLast(([sender]) => sender === "customer")![1];
      const open = status === "WAITING_APPROVAL";
      const approved = !open && !rejectReason;
      await tx.insert(t.cards).values({
        workspaceId,
        requestId: find(requestIds, shop),
        requestVersion: messages.filter(([sender]) => sender === "customer").length,
        type: card.type,
        content: await contentOf(shop, card),
        status: open ? "PENDING" : approved ? "APPROVED" : "REJECTED",
        approvedBy: approved ? salesId : null,
        approvedAt: approved ? minutesAgo(lastMinutes - 5) : null,
        rejectReason: rejectReason ?? null,
        createdAt: minutesAgo(lastMinutes - 0.3),
      });
    }
    // Peringatan rebutan stok baru dapat dihitung setelah semua kartu ada.
    for (const { shop, status, card } of CHATS) {
      if (status !== "WAITING_APPROVAL" || card?.type !== "ORDER") continue;
      await tx
        .update(t.cards)
        .set({ content: await contentOf(shop, card) })
        .where(eq(t.cards.requestId, find(requestIds, shop)));
    }

    // Pesanan beserta riwayat pembelian.
    const requestOfOrder = new Map(
      CHATS.flatMap(({ shop, orderNumber }) =>
        orderNumber ? [[orderNumber, find(requestIds, shop)] as const] : [],
      ),
    );
    const orders = new Map(ORDERS.map((order) => [order.number, { ...order, id: randomUUID() }]));
    const orderLines = [...orders.values()].map((order) => ({
      order,
      lines: order.lines.map(([sku, quantity, offerPercent = 0]) => {
        const variant = find(variants, sku);
        return {
          workspaceId,
          orderId: order.id,
          variantId: variant.id,
          quantity,
          unitPrice: variant.price,
          offerPercent,
          ...calculateLine(quantity, variant.price, offerPercent),
          shippedBatches:
            order.status === "SHIPPED"
              ? [{ arrivedAt: daysAgo(variant.batches[0][1]).toISOString(), quantity }]
              : null,
        };
      }),
    }));
    await tx.insert(t.orders).values(
      orderLines.map(({ order, lines }) => {
        const customer = find(customers, order.shop);
        const { subtotal, customerDiscountAmount, total } = calculateTotals(
          lines.map(({ lineTotal }) => lineTotal),
          customer.discount,
        );
        const createdAt = daysAgo(order.daysAgo);
        return {
          id: order.id,
          workspaceId,
          orderNumber: order.number,
          requestId: requestOfOrder.get(order.number) ?? null,
          customerId: customer.id,
          subtotal,
          discountPercent: customer.discount,
          discount: customerDiscountAmount,
          total,
          deliveryStatus: order.status,
          shippedAt: order.status === "PREPARING" ? null : addDays(createdAt, 1 / 8),
          receivedAt: order.status === "RECEIVED" ? addDays(createdAt, 2) : null,
          approvedBy: salesId,
          createdAt,
        };
      }),
    );
    await tx.insert(t.orderLines).values(orderLines.flatMap(({ lines }) => lines));

    // Catatan langkah agen untuk "Lihat proses".
    const promotionRunId = randomUUID();
    const runs = CHATS.filter(({ card, failure }) => card || failure).map((chat) => {
      const startedAt = minutesAgo(chat.messages.findLast(([sender]) => sender === "customer")![1]);
      return { chat, id: randomUUID(), startedAt };
    });
    await tx.insert(t.agentRuns).values([
      ...runs.map(({ chat, id, startedAt }) => ({
        id,
        workspaceId,
        companyId,
        type: "CHAT" as const,
        requestId: find(requestIds, chat.shop),
        requestVersion: chat.messages.filter(([sender]) => sender === "customer").length,
        status: chat.failure ? ("FAILED" as const) : ("SUCCEEDED" as const),
        startedAt,
        finishedAt: addDays(startedAt, (chat.failure ? 61_000 : 6_000) / DAY_MS),
      })),
      {
        id: promotionRunId,
        workspaceId,
        companyId,
        type: "PROMOTION" as const,
        status: "SUCCEEDED" as const,
        startedAt: minutesAgo(60),
        finishedAt: minutesAgo(59.9),
      },
    ]);
    const PROPOSE_TOOL = { ORDER: "propose_order", QUESTION: "propose_question", ANSWER: "draft_reply" };
    const later = (date: Date, ms: number) => new Date(date.getTime() + ms);
    await tx.insert(t.agentSteps).values([
      ...runs.flatMap(({ chat, id, startedAt }) => [
        {
          workspaceId,
          runId: id,
          agent: "Koordinator",
          type: "PLAN" as const,
          detail: "Baca chat, tentukan jenisnya, lalu siapkan draf yang sesuai.",
          durationMs: 800,
          createdAt: startedAt,
        },
        chat.failure || !chat.card
          ? {
              workspaceId,
              runId: id,
              agent: "Pembaca Pesanan",
              type: "ERROR" as const,
              tool: "read_order",
              detail: chat.failure ?? "",
              durationMs: 60_000,
              createdAt: later(startedAt, 800),
            }
          : {
              workspaceId,
              runId: id,
              agent: "Koordinator",
              type: "TOOL" as const,
              tool: PROPOSE_TOOL[chat.card.type],
              detail: "Draf tersimpan dan belum dikirim.",
              durationMs: 1_600,
              createdAt: later(startedAt, 4_400),
            },
      ]),
      ...[
        ["PLAN", null, "Cari stok lama, lalu cocokkan dengan riwayat pembelian setiap toko.", 800],
        ["TOOL", "get_old_stock_candidates", "Barang yang sudah lebih dari 180 hari di gudang.", 100],
        ["TOOL", "get_purchase_history", "Riwayat pembelian toko yang boleh dikirimi promosi.", 100],
        ["TOOL", "propose_promotion", "Usulan tersimpan dan belum dikirim.", 1_900],
      ].map(([stepType, tool, detail, durationMs], index) => ({
        workspaceId,
        runId: promotionRunId,
        agent: "Pencari Stok Lama",
        type: stepType as "PLAN" | "TOOL",
        tool: tool as string | null,
        detail: detail as string,
        durationMs: durationMs as number,
        createdAt: later(minutesAgo(60), index * 1_000),
      })),
    ]);

    // Promosi.
    const promotions = PROMOTIONS.map((promotion) => ({
      ...promotion,
      id: randomUUID(),
      messageId: promotion.sentDaysAgo === undefined ? null : randomUUID(),
    }));
    const sentPromotions = promotions.filter(
      ({ sentDaysAgo, status }) => sentDaysAgo !== undefined && status !== "SEND_FAILED",
    );
    const textOf = ({ shop, items, sentDaysAgo }: (typeof promotions)[number]) =>
      promotionMessage(
        shop,
        items.map(([sku, discountPercent]) => ({
          itemName: find(variants, sku).itemName,
          discountPercent,
        })),
        addDays(daysAgo(sentDaysAgo ?? 0), OFFER_VALID_DAYS),
      );
    // Semua pesan.
    const chatMessages = CHATS.flatMap(({ shop, earlier = [], messages, unread = 0 }) => {
      const customerId = find(customers, shop).id;
      const own = messages.map((item) => ({
        ...message(customerId, item),
        requestId: find(requestIds, shop),
      }));
      const fromCustomer = own.filter(({ sender }) => sender === "CUSTOMER");
      for (const item of fromCustomer.slice(fromCustomer.length - unread)) item.readBySalesAt = null;
      return [...earlier.map((item) => message(customerId, item)), ...own];
    });
    const promotionMessages = promotions
      .filter(({ messageId }) => messageId)
      .flatMap((promotion) => {
        const { messageId, shop, sentDaysAgo, status, answer, reply } = promotion;
        const sentMinutes = sentDaysAgo! * 24 * 60;
        const customerId = find(customers, shop).id;
        const failed = status === "SEND_FAILED";
        return [
          {
            ...message(customerId, ["sales", sentMinutes, textOf(promotion)]),
            id: messageId!,
            deliveryStatus: failed ? ("FAILED" as const) : ("READ" as const),
          },
          ...(answer ? [message(customerId, ["customer", sentMinutes - 8, answer])] : []),
          ...(reply ? [message(customerId, ["sales", sentMinutes - 12, reply])] : []),
        ];
      });
    await tx.insert(t.messages).values([...chatMessages, ...promotionMessages]);

    await tx.insert(t.promotions).values(
      promotions.map((promotion) => {
        const { id, messageId, shop, reason, status, sentDaysAgo, answer, rejectReason, orderNumber } =
          promotion;
        const sent = sentPromotions.includes(promotion);
        return {
          id,
          workspaceId,
          customerId: find(customers, shop).id,
          source: "AI" as const,
          runId: promotionRunId,
          messageId,
          reason,
          message: textOf(promotion),
          status,
          deliveryStatus: sent ? ("READ" as const) : sentDaysAgo ? ("FAILED" as const) : null,
          approvedBy: sentDaysAgo ? salesId : null,
          rejectReason: rejectReason ?? null,
          answer: answer ?? null,
          sentAt: sent ? daysAgo(sentDaysAgo!) : null,
          validUntil: sent ? addDays(daysAgo(sentDaysAgo!), OFFER_VALID_DAYS) : null,
          orderId: orderNumber ? find(orders, orderNumber).id : null,
          createdAt: sentDaysAgo ? addDays(daysAgo(sentDaysAgo), -1 / 24) : minutesAgo(60),
        };
      }),
    );
    await tx.insert(t.promotionItems).values(
      promotions.flatMap(({ id, items }) =>
        items.map(([sku, discountPercent]) => ({
          workspaceId,
          promotionId: id,
          variantId: find(variants, sku).id,
          discountPercent,
        })),
      ),
    );

    // Hubungan Toko Mawar dengan dua penjual lain.
    for (const { company, messages } of OTHER_CHATS) {
      const [{ id: customerId }] = await tx
        .insert(t.customers)
        .values({
          workspaceId,
          companyId: find(companyIds, company),
          agentId: find(agentIds, "Toko Mawar"),
          name: "Toko Mawar",
          discountPercent: 3,
          createdAt: daysAgo(30),
        })
        .returning({ id: t.customers.id });
      await tx.insert(t.messages).values(messages.map((item) => message(customerId, item)));
    }

    await tx.insert(t.learnedTerms).values(
      TERMS.map(({ shop, term, product, source, daysAgo: age }) => ({
        workspaceId,
        customerId: find(customers, shop).id,
        term,
        productId: find(productIds, product),
        productName: product,
        source,
        createdBy: salesId,
        createdAt: daysAgo(age),
      })),
    );

    return { workspaceId, companyId, salesId };
  });
}
