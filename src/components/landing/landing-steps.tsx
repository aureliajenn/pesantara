import { AmountLine, TotalLine } from "@/components/landing/example-order";
import { ExampleBubble } from "@/components/landing/example-bubble";
import { ExampleButton } from "@/components/landing/example-button";
import { LandingSection } from "@/components/landing/landing-section";
import { motionPart } from "@/components/landing/motion-part";
import { Reveal } from "@/components/landing/reveal";

const STEPS = [
  {
    title: "Toko mengirim chat",
    text: "Toko menulis pesanan dengan kata-katanya sendiri, seperti biasa.",
    label: "Contoh dua chat pesanan dari toko.",
    picture: (
      <>
        <ExampleBubble flat>
          Mba, kirim sprei bunga biru 20, sama bedcover senja king 10
        </ExampleBubble>
        <ExampleBubble flat>Yang melati, king</ExampleBubble>
      </>
    ),
  },
  {
    title: "AI menyusun draf",
    text: "Barang, jumlah, stok, harga, dan diskon tersusun dalam satu draf.",
    label: "Contoh draf pesanan dengan total Rp7.050.000.",
    picture: (
      <div className="rounded-2xl bg-surface px-3 py-1 md:px-4 md:py-2">
        <AmountLine label="20 × Sprei Melati Biru" amount="Rp4.000.000" />
        <AmountLine label="10 × Bedcover Senja" amount="Rp3.500.000" />
        <AmountLine label="Diskon 6%" amount="−Rp450.000" discount />
        <TotalLine className="mt-1 py-2" />
      </div>
    ),
  },
  {
    title: "Sales menyetujui",
    text: "Periksa drafnya, ubah kalau perlu, lalu setujui.",
    label: "Pilihan sales: setujui, ubah, atau tolak.",
    picture: (
      <>
        <ExampleButton tone="primary">Setujui pesanan</ExampleButton>
        <ExampleButton tone="plain">Ubah pesanan</ExampleButton>
        <ExampleButton tone="danger">Tolak & tutup</ExampleButton>
      </>
    ),
  },
];

const SECONDS_BETWEEN_STEPS = 0.85;

export function LandingSteps() {
  return (
    <LandingSection
      id="cara-kerja"
      title="Dari chat ke pesanan dalam 3 langkah"
      className="bg-surface pt-18 md:pt-24"
    >
      <Reveal
        as="ol"
        on="wide"
        threshold={0.3}
        className="relative mt-8 grid gap-4 md:mt-12 lg:grid-cols-3 xl:gap-6"
      >
        {/* The line down the left side on small screens, and across the top on large ones. */}
        <li
          aria-hidden="true"
          role="presentation"
          className="absolute inset-y-0 left-5.75 w-0.5 bg-[#a9cdfb] lg:hidden"
        />
        <li
          aria-hidden="true"
          role="presentation"
          data-motion="grow"
          style={{ animationDuration: "2.1s", animationTimingFunction: "linear" }}
          className="absolute top-5.75 right-0 left-6 hidden h-0.5 origin-left bg-[linear-gradient(90deg,#3473df,#8fc2ff_80%,#8fc2ff00)] lg:block"
        />
        {STEPS.map(({ title, text, label, picture }, index) => {
          const start = 0.1 + index * SECONDS_BETWEEN_STEPS;
          return (
            <Reveal
              key={title}
              as="li"
              on="narrow"
              threshold={0.25}
              className="relative grid grid-cols-[3rem_minmax(0,1fr)] gap-3 md:gap-4 lg:grid-cols-1 lg:grid-rows-[auto_1fr] lg:gap-6"
            >
              <span
                aria-hidden="true"
                {...motionPart("pop", start, 0)}
                className="grid size-12 place-items-center rounded-full bg-primary text-[1.0625rem] font-bold text-on-primary shadow-[0_0_0_8px_#fff]"
              >
                {index + 1}
              </span>
              <div
                {...motionPart("slide", start + 0.15, 0.15)}
                className="grid grid-rows-[auto_auto_1fr] rounded-3xl bg-surface p-4 shadow-[0_0_0_1px_#e1eaf7,0_20px_48px_rgb(30_70_150/0.12)] md:p-6"
              >
                <h3 className="text-[1.0625rem] leading-tight font-bold tracking-[-0.02em]">
                  {title}
                </h3>
                <p className="mt-2 text-[0.9375rem] leading-[1.4] text-pretty text-foreground-soft">
                  {text}
                </p>
                <div
                  role="img"
                  aria-label={label}
                  className="mt-6 grid content-center gap-2 rounded-2xl bg-[#eaf3ff] p-2 text-[0.8125rem] leading-[1.4] md:p-4 lg:min-h-49"
                >
                  {picture}
                </div>
              </div>
            </Reveal>
          );
        })}
      </Reveal>
    </LandingSection>
  );
}
