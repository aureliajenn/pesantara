import { expect, it, vi } from "vitest";
import { registerAsAgent } from "./auth-actions";

vi.mock("@/lib/session", () => ({ startSession: vi.fn(), closeSession: vi.fn() }));

it("toko yang sudah dikenal sales tidak bisa didaftarkan dua kali", async () => {
  const register = (name: string, phone: string) =>
    registerAsAgent({ name, phone, password: "rahasia-uji" });

  expect((await register("toko  cendana", "081299990001"))?.error).toContain("sales");
  expect((await register("Toko Mawar", "081299990001"))?.error).toContain("Silakan masuk");
  expect(await register("Toko Uji", "081299990001")).toBeNull();
});
