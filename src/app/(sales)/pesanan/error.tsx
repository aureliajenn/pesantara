"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";

export default function OrdersError({ retry }: { retry: () => void }) {
  return (
    <>
      <PageHeader title="Pesanan" />
      <ErrorState
        title="Pesanan gagal dimuat"
        description="Periksa koneksi internet, lalu muat ulang."
        action={
          <Button variant="primary" onClick={() => retry()}>
            Muat ulang
          </Button>
        }
      />
    </>
  );
}
