import { and, eq } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { AppError } from "@/db/errors";
import { cards, messages, promotionItems, promotions } from "@/db/schema";
import type { ReplyOffer, TenantContext } from "@/db/types";
import { getItems, getSettings } from "@/pricing/items";
import { getOldStockCandidates } from "@/pricing/old-stock";
import { getOrderWithLines, type OrderWithLines } from "@/pricing/order-change";
import { addDays, formatDayAndMonth, formatRupiah } from "@/pricing/text";
import { deliverOnWeb, queueMessage } from "./messages";
import { getSalesUser } from "./shared";

export type OrderReplyDraft = {
  orderId: string;
  orderNumber: string;
  orderTotal: number;
  text: string;
  // Bagian terpisah yang dapat dihapus sales sebelum mengirim (F03 aturan 9).
  offers: (ReplyOffer & { itemName: string; text: string })[];
};

async function getOrderCard(order: OrderWithLines, db: Database) {
  if (!order.requestId) return null;
  const [card] = await db
    .select()
    .from(cards)
    .where(
      and(
        eq(cards.requestId, order.requestId),
        eq(cards.type, "ORDER"),
        eq(cards.status, "APPROVED"),
      ),
    );
  return card?.content.type === "ORDER" ? { id: card.id, content: card.content } : null;
}

// Daftar barang dan harga diambil dari pesanan yang sudah disetujui, bukan dari LLM.
export async function getOrderReplyDraft(
  ctx: TenantContext,
  orderId: string,
  db: Database = getDb(),
): Promise<OrderReplyDraft> {
  const order = await getOrderWithLines(ctx, orderId, db);
  const card = await getOrderCard(order, db);
  const offers = card?.content.offers ?? [];
  const items = await getItems(
    ctx,
    [...order.lines.map(({ sku }) => sku), ...offers.map(({ sku }) => sku)],
    db,
  );
  const incomplete = card?.content.quote.lines.some(({ stockWarning }) => stockWarning);
  const { offerValidDays } = await getSettings(ctx, db);
  const until = formatDayAndMonth(addDays(new Date(), offerValidDays));
  return {
    orderId,
    orderNumber: order.orderNumber,
    orderTotal: order.total,
    text: [
      incomplete
        ? "Sebagian barangnya sedang terbatas, Kak. Yang bisa kami siapkan:"
        : "Baik, pesanannya kami siapkan ya. Ini rinciannya:",
      "",
      ...order.lines.map((line) => {
        const offer = line.offerPercent ? ` (diskon tawaran ${line.offerPercent}%)` : "";
        return `${line.quantity} × ${items.get(line.sku)!.itemName}, ${formatRupiah(line.lineTotal)}${offer}`;
      }),
      `Potongan ${order.customerName} ${order.discountPercent}%, ${formatRupiah(-order.discount)}`,
      `Total ${formatRupiah(order.total)}`,
    ].join("\n"),
    offers: offers.map((offer) => {
      const { itemName } = items.get(offer.sku)!;
      const discount = offer.discountPercent ? ` dengan diskon ${offer.discountPercent}%` : "";
      return { ...offer, itemName, text: `Ada juga ${itemName}${discount}, berlaku sampai ${until}.` };
    }),
  };
}

// Mengirim balasan. Tidak pernah menyetujui atau membuat pesanan (F04 aturan 9).
// Hanya penawaran yang ikut di sini yang disimpan sebagai promosi.
export async function sendOrderReply(
  ctx: TenantContext,
  orderId: string,
  salesUserId: string,
  text: string,
  includedOffers: { sku: string }[] = [],
  messageId?: string,
  db: Database = getDb(),
): Promise<{ messageId: string }> {
  return db.transaction(async (tx) => {
    await getSalesUser(ctx, salesUserId, tx);
    const order = await getOrderWithLines(ctx, orderId, tx, true);
    if (messageId) {
      const [sent] = await tx
        .select({ customerId: messages.customerId })
        .from(messages)
        .where(eq(messages.id, messageId));
      if (sent?.customerId === order.customerId) return { messageId };
      if (sent) throw new AppError("INVALID_INPUT", "Id pesan sudah dipakai.");
    }

    const draft = await getOrderReplyDraft(ctx, orderId, tx);
    const card = await getOrderCard(order, tx);
    const skus = [...new Set(includedOffers.map(({ sku }) => sku))];
    const offers = skus.map((sku) => {
      const offer = draft.offers.find((candidate) => candidate.sku === sku);
      if (!offer) throw new AppError("INVALID_INPUT", `Penawaran ${sku} tidak ada di kartu ini.`);
      return offer;
    });
    if (offers.length > 0) {
      // Diperiksa lagi: stok bisa habis atau toko berhenti menerima promosi sejak kartu disetujui.
      const [candidates] = await getOldStockCandidates(ctx, order.customerId, tx);
      const allowed = new Set(candidates?.items.map(({ sku }) => sku));
      const refused = offers.find(({ sku }) => !allowed.has(sku));
      if (refused) {
        throw new AppError(
          "INVALID_INPUT",
          `${refused.itemName} tidak dapat ditawarkan lagi. Hapus penawarannya dari balasan.`,
        );
      }
    }

    const body = [text.trim(), ...offers.map((offer) => offer.text)].join("\n\n");
    if (!text.trim()) throw new AppError("INVALID_INPUT", "Pesan belum berisi teks.");
    const id = await queueMessage(
      ctx,
      { customerId: order.customerId, requestId: order.requestId, text: body, messageId },
      tx,
    );
    const items = await getItems(ctx, skus, tx);
    for (const offer of offers) {
      const [promotion] = await tx
        .insert(promotions)
        .values({
          workspaceId: ctx.workspaceId,
          customerId: order.customerId,
          source: "ORDER_REPLY",
          cardId: card!.id,
          messageId: id,
          reason: offer.reason,
          message: offer.text,
          status: "SENT",
          deliveryStatus: "PENDING",
          approvedBy: salesUserId,
        })
        .returning({ id: promotions.id });
      await tx.insert(promotionItems).values({
        workspaceId: ctx.workspaceId,
        promotionId: promotion.id,
        variantId: items.get(offer.sku)!.variantId,
        discountPercent: offer.discountPercent,
      });
    }
    await deliverOnWeb(ctx, id, tx);
    return { messageId: id };
  });
}

export function describeOrderChange(
  order: Pick<OrderWithLines, "orderNumber" | "total" | "deliveryStatus">,
  lines: { itemName: string; quantity: number }[],
) {
  if (order.deliveryStatus === "CANCELLED") {
    return `Baik Kak, pesanan ${order.orderNumber} kami batalkan. Kabari saja kalau mau pesan lagi.`;
  }
  const items = lines.map(({ itemName, quantity }) => `${quantity} × ${itemName}`).join(", ");
  return `Baik Kak, pesanan ${order.orderNumber} kami ubah menjadi ${items}. Totalnya ${formatRupiah(order.total)}.`;
}
