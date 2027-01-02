import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Database } from "@/db/client";
import { AppError } from "@/db/errors";
import { agentRuns, agentSteps, salesUsers, stock, variants } from "@/db/schema";
import type { TenantContext } from "@/db/types";

// Setiap tindakan di modul ini harus dilakukan oleh sales dari penjual yang sama.
export async function getSalesUser(ctx: TenantContext, salesUserId: string, tx: Database) {
  const [user] = await tx
    .select({ id: salesUsers.id, name: salesUsers.name })
    .from(salesUsers)
    .where(
      and(
        eq(salesUsers.id, salesUserId),
        eq(salesUsers.workspaceId, ctx.workspaceId),
        eq(salesUsers.companyId, ctx.companyId),
      ),
    );
  if (!user) throw new AppError("FORBIDDEN", "Akun ini tidak berhak melakukan tindakan ini.");
  return user;
}

// Stok selalu dikunci dengan urutan yang sama agar dua persetujuan tidak saling menunggu.
export async function lockStockRows(ctx: TenantContext, skus: string[], tx: Database) {
  const rows = await tx
    .select({ variantId: variants.id })
    .from(variants)
    .where(and(eq(variants.workspaceId, ctx.workspaceId), inArray(variants.sku, skus)));
  await tx
    .select({ id: stock.id })
    .from(stock)
    .where(inArray(stock.variantId, rows.map(({ variantId }) => variantId)))
    .orderBy(asc(stock.variantId))
    .for("update");
}

// Nilai negatif melepas stok. Basis data menolak hasil di luar 0 sampai on_hand.
export async function addLocked(variantId: string, quantity: number, tx: Database) {
  if (quantity === 0) return;
  await tx
    .update(stock)
    .set({ locked: sql`${stock.locked} + ${quantity}` })
    .where(eq(stock.variantId, variantId));
}

// Keputusan sales muncul di "Lihat proses" setelah langkah agen (S03).
export async function logDecision(
  ctx: TenantContext,
  run: { requestId: string } | { runId: string },
  agent: string,
  detail: string,
  tx: Database,
) {
  let runId = "runId" in run ? run.runId : undefined;
  if ("requestId" in run) {
    const [latest] = await tx
      .select({ id: agentRuns.id })
      .from(agentRuns)
      .where(eq(agentRuns.requestId, run.requestId))
      .orderBy(desc(agentRuns.startedAt))
      .limit(1);
    runId = latest?.id;
  }
  if (!runId) return;
  await tx
    .insert(agentSteps)
    .values({ workspaceId: ctx.workspaceId, runId, agent, type: "APPROVAL", detail });
}

export function requireReason(reason: string | undefined) {
  const text = reason?.trim();
  if (!text) throw new AppError("INVALID_INPUT", "Alasan wajib diisi.");
  return text;
}
