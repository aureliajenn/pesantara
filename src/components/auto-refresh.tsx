"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const REFRESH_MS = 3000;

// A failed router.refresh() reloads the whole page and loses typed text,
// so the server is checked first.
export async function isServerReachable() {
  try {
    const response = await fetch("/icon.svg", { method: "HEAD", cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}

// Checks for new messages until the backend can push them.
export function AutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    async function check() {
      if (!document.hidden && (await isServerReachable()) && active) router.refresh();
      if (active) timer = setTimeout(check, REFRESH_MS);
    }

    timer = setTimeout(check, REFRESH_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [router]);

  return null;
}
