import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button-link";

export const metadata: Metadata = { title: "Halaman tidak ditemukan | Pesantara" };

export default function NotFound() {
  return (
    <main className="grid flex-1 place-content-center">
      <div className="grid justify-items-center gap-2 px-6 py-12 text-center">
        <h1 className="text-heading font-semibold">Halaman tidak ditemukan</h1>
        <p className="max-w-[46ch] text-muted">
          Alamatnya mungkin salah atau halamannya sudah dipindahkan.
        </p>
        <ButtonLink href="/" variant="primary" className="mt-2">
          Ke halaman awal
        </ButtonLink>
      </div>
    </main>
  );
}
