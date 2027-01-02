import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";
import { readEnv } from "./src/lib/env";

loadEnvConfig(process.cwd());

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  casing: "snake_case",
  dbCredentials: { url: readEnv().DATABASE_URL },
});
