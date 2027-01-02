import { afterEach, expect, it, vi } from "vitest";
import { isServerReachable } from "./auto-refresh";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("halaman hanya disegarkan kalau server menjawab tanpa kesalahan", async () => {
  vi.stubGlobal("fetch", async () => new Response(null, { status: 200 }));
  expect(await isServerReachable()).toBe(true);

  vi.stubGlobal("fetch", async () => new Response(null, { status: 502 }));
  expect(await isServerReachable()).toBe(false);

  vi.stubGlobal("fetch", async () => Promise.reject(new TypeError("Failed to fetch")));
  expect(await isServerReachable()).toBe(false);
});
