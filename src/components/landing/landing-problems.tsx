import type { ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { ExampleBubble } from "@/components/landing/example-bubble";
import { LandingSection } from "@/components/landing/landing-section";
import { motionPart } from "@/components/landing/motion-part";
import { Reveal } from "@/components/landing/reveal";

const CHATS = [
  { name: "Toko Anggrek", text: "Kak, sprei bunga biru 5 ya", unread: 12, color: "#0b7a94" },
  { name: "Toko Dahlia", text: "Jadi kirim kapan?", unread: 9, color: "#33339b" },
  { name: "Toko Seruni", text: "Bedcover masih ada?", unread: 10, color: "#0f59c2" },
  { name: "Toko Kemuning", text: "Tolong dibalas ya", unread: 7, color: "#7a3fa8" },
  { name: "Toko Mawar", text: "Mba, kirim sprei bunga biru 20", unread: 3, color: "#3473df" },
];

const NOTE_SHADOW = "shadow-[0_4px_16px_rgb(30_70_150/0.1)]";

function Problem({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-[0.9375rem] font-semibold text-[#b00018] md:text-[0.8125rem]">
      <CloseIcon className="size-4" />
      {children}
    </span>
  );
}

function Mistake({ children }: { children: ReactNode }) {
  return <span className="border-b-2 border-[#c8102e]">{children}</span>;
}

const PROBLEMS = [
  {
    title: "Pesanan tercecer",
    text: "Chat baru terus masuk, pesanan lama tenggelam sebelum sempat dibalas.",
    label: "Contoh daftar chat yang penuh. Pesanan Toko Mawar ada di paling bawah.",
    picture: (
      <div className="grid gap-1 self-end mask-[linear-gradient(#000_66%,transparent_96%)]">
        {CHATS.map(({ name, text, unread, color }) => (
          <div
            key={name}
            className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2 text-xs leading-[1.4] shadow-[0_4px_12px_rgb(30_70_150/0.08)]"
          >
            <span
              style={{ backgroundColor: color }}
              className="grid size-8 shrink-0 place-items-center rounded-full text-[0.8125rem] font-semibold text-white"
            >
              {name.charAt("Toko ".length)}
            </span>
            <span className="min-w-0 flex-1 truncate text-muted">
              <span className="block text-[0.8125rem] font-semibold text-foreground">{name}</span>
              {text}
            </span>
            <span className="min-w-6 rounded-full bg-[#c8102e] px-2 text-center leading-6 font-semibold text-white">
              {unread}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Salah catat",
    text: "Setiap toko punya sebutan sendiri untuk barang yang sama.",
    label: "Contoh: toko memesan 20 sprei bunga biru, tetapi sales mencatat 12 Sprei Mawar Biru.",
    picture: (
      <div className="grid gap-3">
        <ExampleBubble name="Toko Kenanga">
          Yang <span className="-mx-0.5 rounded-sm bg-[#dbe9fd] px-1">bunga biru 20</span> ya, king
        </ExampleBubble>
        <div className={`grid -rotate-[1.5deg] gap-2 rounded-2xl bg-[#fff8e6] p-4 ${NOTE_SHADOW}`}>
          <span className="text-xs text-[#6b5320]">Catatan sales</span>
          <span className="text-[0.9375rem] font-semibold">
            <Mistake>12</Mistake> × Sprei <Mistake>Mawar</Mistake> Biru King
          </span>
          <Problem>Seharusnya 20 × Melati Biru</Problem>
        </div>
      </div>
    ),
  },
  {
    title: "Stok ternyata kosong",
    text: "Barang sudah dijanjikan sebelum stoknya dicek.",
    label: "Contoh: sales menjanjikan bedcover, padahal stoknya 0 buah.",
    picture: (
      <div className="grid gap-3">
        <ExampleBubble name="Toko Seruni">Bedcover senja queen 6, ada?</ExampleBubble>
        <ExampleBubble own>Ada Kak, saya kirim besok</ExampleBubble>
        <div className={`grid gap-2 rounded-2xl bg-surface p-4 ${NOTE_SHADOW}`}>
          <span className="text-[0.9375rem] font-semibold">Bedcover Senja Queen</span>
          <Problem>Stok di gudang 0 buah</Problem>
        </div>
      </div>
    ),
  },
];

export function LandingProblems() {
  return (
    <LandingSection
      title="Chat ramai, pesanan mudah terlewat"
      className="bg-linear-to-b from-[#eaf3ff] to-surface pt-18 md:pt-24"
    >
      <Reveal
        as="ul"
        on="wide"
        className="mx-auto mt-8 grid max-w-120 gap-8 md:mt-12 lg:max-w-none lg:grid-cols-3 lg:gap-4 xl:gap-6"
      >
        {PROBLEMS.map(({ title, text, label, picture }, index) => (
          <li key={title} {...motionPart("rise", index * 0.12)}>
            <Reveal on="narrow" motion="rise">
              <div role="img" aria-label={label} className="grid content-center lg:h-66">
                {picture}
              </div>
              <h3 className="mt-4 text-[1.0625rem] leading-tight font-bold tracking-[-0.02em] lg:mt-6">
                {title}
              </h3>
              <p className="mt-2 text-[0.9375rem] leading-[1.4] text-pretty text-foreground-soft">
                {text}
              </p>
            </Reveal>
          </li>
        ))}
      </Reveal>
    </LandingSection>
  );
}
