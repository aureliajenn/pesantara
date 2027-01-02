"use client";

import { Button } from "@/components/ui/button";

export const SELLER_SEARCH_ID = "seller-search";

export function FindSellerButton() {
  return (
    <Button
      variant="primary"
      onClick={() => document.getElementById(SELLER_SEARCH_ID)?.focus()}
    >
      Cari penjual
    </Button>
  );
}
