"use client";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";

export default function RootError({ retry }: { retry: () => void }) {
  return (
    <main className="grid flex-1 place-content-center">
      <ErrorState
        title="Halaman gagal dimuat"
        description="Periksa koneksi internet, lalu muat ulang."
        action={
          <Button variant="primary" onClick={() => retry()}>
            Muat ulang
          </Button>
        }
      />
    </main>
  );
}
