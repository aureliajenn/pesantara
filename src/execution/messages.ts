import { and, eq } from "drizzle-orm";
import { getDb, type Database } from "@/db/client";
import { AppError } from "@/db/errors";
import { customers, messages, promotions, requests } from "@/db/schema";
import type { TenantContext } from "@/db/types";
import { getSettings } from "@/pricing/items";
import { addDays } from "@/pricing/text";

export type DeliveryResult = "SENT" | "READ" | "FAILED";

type OutgoingMessage = {
  customerId: string;
  requestId?: string | null;
  text: string;
  // Dari browser, agar tombol yang ditekan dua kali tidak membuat dua pesan.
  messageId?: string;
};

// Menyimpan pesan yang sudah disetujui sales dengan status PENDING.
export async function queueMessage(ctx: TenantContext, outgoing: OutgoingMessage, tx: Database) {
  const text = outgoing.text.trim();
  if (!text) throw new AppError("INVALID_INPUT", "Pesan belum berisi teks.");
  const [message] = await tx
    .insert(messages)
    .values({
      id: outgoing.messageId,
      workspaceId: ctx.workspaceId,
      customerId: outgoing.customerId,
      requestId: outgoing.requestId,
      sender: "SALES",
      text,
      deliveryStatus: "PENDING",
    })
    .returning({ id: messages.id });
  return message.id;
}

// Di web, pesan sampai begitu tersimpan. Pesan WhatsApp menunggu laporan dari kanalnya,
// yang kemudian memanggil recordDelivery.
export async function deliverOnWeb(ctx: TenantContext, messageId: string, tx: Database) {
  const [row] = await tx
    .select({ channel: requests.channel })
    .from(messages)
    .leftJoin(requests, eq(requests.id, messages.requestId))
    .where(eq(messages.id, messageId));
  if (row?.channel !== "WHATSAPP") await recordDelivery(ctx, messageId, "SENT", tx);
}

// Mencatat hasil pengiriman, juga untuk promosi dan penawaran yang dibawa pesan itu.
// Masa berlaku baru dimulai saat pesan berhasil terkirim (F03 aturan 5 dan 9).
export async function recordDelivery(
  ctx: TenantContext,
  messageId: string,
  result: DeliveryResult,
  db: Database = getDb(),
) {
  await db.transaction(async (tx) => {
    const [row] = await tx
      .select({ message: messages })
      .from(messages)
      .innerJoin(customers, eq(customers.id, messages.customerId))
      .where(
        and(
          eq(messages.id, messageId),
          eq(messages.workspaceId, ctx.workspaceId),
          eq(customers.companyId, ctx.companyId),
          eq(messages.sender, "SALES"),
        ),
      )
      .for("update", { of: messages });
    if (!row) throw new AppError("NOT_FOUND", "Pesan tidak ditemukan.");
    const current = row.message.deliveryStatus;
    // Laporan dapat datang terlambat atau berulang.
    if (current === "READ" || current === result) return;
    if (current === "SENT" && result === "FAILED") return;

    await tx.update(messages).set({ deliveryStatus: result }).where(eq(messages.id, messageId));
    const carried = await tx.select().from(promotions).where(eq(promotions.messageId, messageId));
    if (carried.length === 0) return;
    const { offerValidDays } = await getSettings(ctx, tx);
    const sentAt = new Date();
    for (const { id, status, sentAt: startedAt } of carried) {
      const waiting = !startedAt && (status === "SENT" || status === "SEND_FAILED");
      await tx
        .update(promotions)
        .set({
          deliveryStatus: result,
          ...(waiting && result === "FAILED" && { status: "SEND_FAILED" as const }),
          ...(waiting &&
            result !== "FAILED" && {
              status: "SENT" as const,
              sentAt,
              validUntil: addDays(sentAt, offerValidDays),
            }),
        })
        .where(eq(promotions.id, id));
    }
  });
}
