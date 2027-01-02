import { loadEnvConfig } from "@next/env";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "./client";
import { workspaces } from "./schema";
import { seedWorkspace } from "./seed";

// Mengembalikan data tim ke keadaan awal (S05). Salinan demo pengunjung tidak berubah.
// Jalankan: npm run db:reset-team

const accountsSchema = z.object({
  TEAM_SALES_EMAIL: z.email(),
  TEAM_SALES_PASSWORD: z.string().min(8),
  TEAM_SHOP_PASSWORD: z.string().min(8),
});

async function main() {
  loadEnvConfig(process.cwd());
  const parsed = accountsSchema.safeParse(process.env);
  if (!parsed.success) {
    const names = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    console.error(`Isi dulu di .env.local (kata sandi minimal 8 karakter): ${names}`);
    return 1;
  }
  const env = parsed.data;
  await getDb().transaction(async (tx) => {
    await tx.delete(workspaces).where(eq(workspaces.type, "TEAM"));
    await seedWorkspace(tx, "TEAM", {
      salesEmail: env.TEAM_SALES_EMAIL,
      salesPassword: env.TEAM_SALES_PASSWORD,
      shopPassword: env.TEAM_SHOP_PASSWORD,
      shopPhonePrefix: "08130000000",
    });
  });
  console.log("Data tim sudah kembali ke keadaan awal.");
  return 0;
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error("Data tim gagal diatur ulang. Tidak ada yang berubah.", error);
    process.exit(1);
  },
);
