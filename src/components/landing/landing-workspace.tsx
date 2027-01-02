import Image from "next/image";
import { LandingSection } from "@/components/landing/landing-section";
import { Reveal } from "@/components/landing/reveal";

export function LandingWorkspace() {
  return (
    <LandingSection
      title="Semua chat toko dalam satu layar kerja"
      description="Baca chat, cek rincian pesanan, dan setujui tanpa berpindah aplikasi."
      className="bg-linear-to-b from-surface to-[#eaf3ff]"
    >
      <Reveal motion="rise" className="mt-8 md:mt-12">
        <div
          tabIndex={0}
          role="group"
          aria-label="Gambar layar Chat, bisa digeser"
          className="overflow-x-auto rounded-3xl shadow-[0_0_0_1px_#e1eaf7,0_20px_48px_rgb(30_70_150/0.12)] focus-visible:outline-2 focus-visible:outline-primary"
        >
          <Image
            src="/images/landing/chat.webp"
            alt="Layar Chat Pesantara: daftar toko di kiri, serta rincian pesanan dan tombol setujui di kanan"
            width={1920}
            height={1200}
            sizes="(min-width: 1241px) 1136px, (min-width: 721px) 100vw, 760px"
            className="h-auto w-190 max-w-none md:w-full"
          />
        </div>
      </Reveal>
    </LandingSection>
  );
}
