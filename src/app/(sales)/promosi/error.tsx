"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";

export default function PromotionsError({ retry }: { retry: () => void }) {
  return (
    <>
      <PageHeader title="Promosi" />
      <ErrorState
        title="Promosi gagal dimuat"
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
