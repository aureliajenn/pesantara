import { describe, expect, it } from "vitest";
import { readEnv } from "./env";

describe("readEnv", () => {
  it("menerima alamat PostgreSQL", () => {
    const DATABASE_URL = "postgresql://user:pass@localhost:5432/db";
    expect(readEnv({ DATABASE_URL })).toEqual({ DATABASE_URL });
  });

  it("menolak DATABASE_URL yang kosong atau bukan PostgreSQL", () => {
    expect(() => readEnv({})).toThrow();
    expect(() => readEnv({ DATABASE_URL: "https://contoh.id" })).toThrow();
  });
});
