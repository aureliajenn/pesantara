import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzleNode } from "drizzle-orm/node-postgres";
import { migrate as migrateNode } from "drizzle-orm/node-postgres/migrator";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { Pool } from "pg";
import type { Database } from "./client";
import * as schema from "./schema";

const CONFIG = { schema, casing: "snake_case" } as const;
const MIGRATIONS = { migrationsFolder: "./drizzle" };

// Hanya untuk tes. PGlite adalah PostgreSQL di dalam memori, jadi tes tidak memerlukan Docker.
export async function createTestDb(): Promise<Database> {
  const db = drizzle(new PGlite(), CONFIG);
  await migrate(db, MIGRATIONS);
  return db;
}

// PGlite hanya memiliki satu koneksi. Tes persetujuan bersamaan memerlukan PostgreSQL asli.
export async function connectTestPostgres(url: string) {
  const pool = new Pool({ connectionString: url, max: 10 });
  const db = drizzleNode(pool, CONFIG);
  await migrateNode(db, MIGRATIONS);
  return { db: db as Database, close: () => pool.end() };
}
