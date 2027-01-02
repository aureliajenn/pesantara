import { drizzle } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { Pool } from "pg";
import { readEnv } from "@/lib/env";
import * as schema from "./schema";

// Cocok untuk koneksi biasa, transaksi, dan basis data tes.
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

// Disimpan di globalThis agar hot reload tidak membuka pool baru terus-menerus.
const globalForDb = globalThis as unknown as { pool?: Pool };

export function getDb() {
  globalForDb.pool ??= new Pool({ connectionString: readEnv().DATABASE_URL });
  return drizzle(globalForDb.pool, { schema, casing: "snake_case" });
}
