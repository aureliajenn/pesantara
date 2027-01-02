import Image from "next/image";
import { CheckIcon } from "@/components/icons";
import { ExampleBubble } from "@/components/landing/example-bubble";
import { LandingSection } from "@/components/landing/landing-section";

const CHOICE =
  "flex min-h-11 items-center justify-center gap-2 rounded-full font-semibold";
const OUTLINED = "bg-surface ring-1 ring-border-strong ring-inset";

const STEPS = [
  {
    title: "Toko mengirim chat",
    text: "Toko menulis pesanan dengan kata-katanya sendiri, seperti biasa.",
    label: "Contoh dua chat pesanan dari toko.",
    picture: (
      <>
        <ExampleBubble>
          Mba, kirim sprei bunga biru 20, sama bedcover senja king 10
        </ExampleBubble>
        <ExampleBubble>Yang melati, king</ExampleBubble>
      </>
    ),
  },
  {
    title: "AI menyusun draf",
    text: "Barang, jumlah, stok, harga, dan diskon tersusun dalam satu draf.",
    label: "Contoh draf pesanan dengan total Rp7.050.000.",
    picture: (
      <div className="grid gap-2 rounded-2xl bg-surface p-4">
        {[
          ["20 × Sprei Melati Biru", "Rp4.000.000"],
          ["10 × Bedcover Senja", "Rp3.500.000"],
          ["Potongan 6%", "−Rp450.000"],
          ["Total", "Rp7.050.000"],
        ].map(([label, amount]) => (
          <span
            key={label}
            className="flex justify-between gap-3 last:border-t last:border-dashed last:border-border-input last:pt-2 last:font-bold"
          >
            <span>{label}</span>
            <span>{amount}</span>
          </span>
        ))}
      </div>
    ),
  },
  {
    title: "Sales menyetujui",
    text: "Periksa drafnya, ubah kalau perlu, lalu setujui.",
    label: "Pilihan sales: setujui, ubah, atau tolak.",
    picture: (
      <>
        <span className={`${CHOICE} bg-primary text-on-primary`}>
          <CheckIcon className="size-4" />
          Setujui pesanan
        </span>
        <span className={`${CHOICE} ${OUTLINED}`}>Ubah pesanan</span>
        <span className={`${CHOICE} ${OUTLINED} text-danger`}>Tolak & tutup</span>
      </>
    ),
  },
];

export function LandingSteps() {
  return (
    <LandingSection
      id="cara-kerja"
      title="Dari chat ke pesanan dalam 3 langkah"
      className="bg-linear-to-b from-surface to-primary-soft"
    >
      <ol className="mt-10 grid gap-5 lg:mt-12 lg:grid-cols-3 lg:gap-6">
        {STEPS.map(({ title, text, label, picture }, index) => (
          <li key={title} className="grid content-start rounded-3xl bg-surface p-5 shadow-panel lg:p-6">
            <span
              aria-hidden="true"
              className="mb-4 grid size-10 place-items-center rounded-full bg-primary text-[1.0625rem] font-bold text-on-primary"
            >
              {index + 1}
            </span>
            <h3 className="text-[1.0625rem] font-bold">{title}</h3>
            <p className="mt-2 text-[0.9375rem] text-foreground-soft">{text}</p>
            <div
              role="img"
              aria-label={label}
              className="mt-5 grid content-center gap-2 rounded-2xl bg-primary-soft p-4 text-sm lg:min-h-49"
            >
              {picture}
            </div>
          </li>
        ))}
      </ol>
      <h3 className="mx-auto mt-18 max-w-170 text-center text-heading font-bold text-balance lg:mt-24 lg:text-[1.375rem]">
        Semua chat toko dalam satu layar kerja
      </h3>
      <p className="mx-auto mt-3 max-w-170 text-center text-[1.0625rem] text-pretty text-foreground-soft">
        Baca chat, cek rincian pesanan, dan setujui tanpa berpindah aplikasi.
      </p>
      <div
        tabIndex={0}
        role="group"
        aria-label="Gambar layar Chat, bisa digeser"
        className="mt-8 overflow-x-auto rounded-2xl shadow-panel focus-visible:outline-2 focus-visible:outline-primary lg:rounded-3xl"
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
    </LandingSection>
  );
}
