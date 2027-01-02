import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Database } from "@/db/client";
import { workspaces } from "@/db/schema";
import { connectTestPostgres } from "@/db/test-db";
import { approveCard } from "./cards";
import { createWorkspace, type TestWorkspace } from "./fixtures";
import { setDeliveryStatus } from "./orders";

// Memerlukan PostgreSQL asli, misalnya:
// TEST_DATABASE_URL=postgresql://pesantara:pesantara@localhost:5432/pesantara_test npm test
const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("permintaan bersamaan", () => {
  let db: Database;
  let close: () => Promise<void>;
  const created: TestWorkspace[] = [];
  const start = async () => {
    const workspace = await createWorkspace(db);
    created.push(workspace);
    return workspace;
  };

  beforeAll(async () => {
    ({ db, close } = await connectTestPostgres(url!));
  }, 60_000);
  afterAll(async () => {
    for (const { ctx } of created) await db.delete(workspaces).where(eq(workspaces.id, ctx.workspaceId));
    await close();
  });

  it("membuat satu pesanan walaupun tombol ditekan 5 kali", async () => {
    const w = await start();
    const card = await w.card("Toko Mawar");
    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => approveCard(w.ctx, card.id, w.ctx.salesId, {}, db)),
    );
    expect(results.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
    expect((await w.item("SPR-MLB-180")).locked).toBe(35);
  });

  it("tidak pernah mengunci lebih dari stok", async () => {
    for (let round = 0; round < 10; round++) {
      const w = await start();
      // Mawar perlu 20 dan Kenanga perlu 10, padahal stok bebasnya 25.
      const cards = [await w.card("Toko Mawar"), await w.card("Toko Kenanga")];
      const results = await Promise.allSettled(
        cards.map(({ id }) => approveCard(w.ctx, id, w.ctx.salesId, {}, db)),
      );
      const refused = results.filter((result) => result.status === "rejected");
      expect(refused).toHaveLength(1);
      expect(refused[0].reason).toMatchObject({ code: "STOCK_CHANGED" });
      const item = await w.item("SPR-MLB-180");
      expect(item.locked).toBeLessThanOrEqual(item.onHand);
    }
  });

  it("mengurangi stok satu kali walaupun Dikirim ditekan dua kali", async () => {
    const w = await start();
    const order = await w.order("SO-0001");
    const results = await Promise.allSettled(
      [1, 2].map(() => setDeliveryStatus(w.ctx, order.id, w.ctx.salesId, "SHIPPED", db)),
    );
    expect(results.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
    expect(await w.item("SPR-MLB-180")).toMatchObject({ onHand: 25, locked: 0 });
  });
});
