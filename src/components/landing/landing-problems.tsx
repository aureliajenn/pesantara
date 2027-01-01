import type { ReactNode } from "react";
import { WarningIcon } from "@/components/icons";
import { ExampleBubble } from "@/components/landing/example-bubble";
import { LandingSection } from "@/components/landing/landing-section";

const CHATS = [
  { name: "Toko Anggrek", text: "Kak, sprei bunga biru 5 ya", unread: 12 },
  { name: "Toko Dahlia", text: "Jadi kirim kapan?", unread: 9 },
  { name: "Toko Seruni", text: "Bedcover masih ada?", unread: 10 },
  { name: "Toko Mawar", text: "Mba, kirim sprei bunga biru 20", unread: 3 },
];

function Problem({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-sm font-semibold text-danger">
      <WarningIcon className="size-4 shrink-0" />
      {children}
    </p>
  );
}

const PROBLEMS = [
  {
    title: "Pesanan tercecer",
    text: "Chat baru terus masuk, pesanan lama tenggelam sebelum sempat dibalas.",
    label: "Contoh daftar chat yang penuh. Pesanan Toko Mawar ada di paling bawah.",
    picture: (
      <div className="grid gap-1.5">
        {CHATS.map(({ name, text, unread }) => (
          <div
            key={name}
            className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2 text-xs shadow-panel last:opacity-50"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-semibold text-on-primary">
              {name.charAt("Toko ".length)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{name}</span>
              <span className="block truncate text-muted">{text}</span>
            </span>
            <span className="rounded-full bg-danger px-2 py-0.5 font-semibold text-white">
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
        <ExampleBubble name="Toko Kenanga">Yang bunga biru 20 ya, king</ExampleBubble>
        <div className="grid gap-2 rounded-2xl bg-warning-soft p-4 shadow-panel">
          <span className="text-xs text-warning">Catatan sales</span>
          <span className="text-[0.9375rem] font-semibold">12 × Sprei Mawar Biru King</span>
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
        <div className="grid gap-2 rounded-2xl bg-surface p-4 shadow-panel">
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
      className="bg-linear-to-b from-primary-soft to-surface"
    >
      <ul className="mx-auto mt-10 grid max-w-120 gap-10 lg:mt-12 lg:max-w-none lg:grid-cols-3 lg:gap-6">
        {PROBLEMS.map(({ title, text, label, picture }) => (
          <li key={title}>
            <div role="img" aria-label={label} className="grid content-center lg:h-66">
              {picture}
            </div>
            <h3 className="mt-5 text-[1.0625rem] font-bold">{title}</h3>
            <p className="mt-2 text-[0.9375rem] text-foreground-soft">{text}</p>
          </li>
        ))}
      </ul>
    </LandingSection>
  );
}
