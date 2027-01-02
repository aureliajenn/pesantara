import type { ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import { ExampleButton } from "@/components/landing/example-button";
import { motionPart } from "@/components/landing/motion-part";

// A torn edge, so the draft looks like a paper note.
const TORN_EDGE =
  "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%";

const LINES = [
  {
    words: "sprei bunga biru 20, yang melati",
    item: "20 × Sprei Melati Biru King",
    amount: "Rp4.000.000",
    stock: "25 buah tersedia",
  },
  {
    words: "bedcover senja king 10",
    item: "10 × Bedcover Senja King",
    amount: "Rp3.500.000",
    stock: "30 buah tersedia",
  },
];

type AmountLineProps = { label: string; amount: string; discount?: boolean };

export function AmountLine({ label, amount, discount }: AmountLineProps) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <span>{label}</span>
      <span className={discount ? "text-[#b00018]" : ""}>{amount}</span>
    </div>
  );
}

export function TotalLine({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex justify-between gap-4 border-t border-dashed border-[#b9c8de] font-semibold md:text-[1.0625rem] md:tracking-[-0.02em] ${className}`}
    >
      <span>Total</span>
      <span>Rp7.050.000</span>
    </div>
  );
}

function Note({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="w-full drop-shadow-[0_20px_32px_rgb(20_60_150/0.18)]"
    >
      <div
        className="rounded-t-3xl bg-surface px-5 py-6 text-[0.9375rem] leading-[1.4] md:px-6 md:text-[0.8125rem]"
        style={{ mask: TORN_EDGE, WebkitMask: TORN_EDGE }}
      >
        <div className="flex items-center justify-between gap-3 border-b border-dashed border-[#b9c8de] pb-4">
          <span className="text-xl font-bold md:text-[1.0625rem]">Toko Mawar</span>
          <span className="rounded-full bg-[#e4effe] px-3 py-1 text-[0.8125rem] leading-[1.4] font-semibold md:text-xs text-[#0b4db8]">
            Draf pesanan
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

// The short note in the hero. The bubble appears first, then the note, then each row.
export function ExampleOrder() {
  return (
    <Note label="Contoh draf pesanan Toko Mawar. Totalnya Rp7.050.000.">
      {LINES.map(({ item, amount }, index) => (
        <div key={item} {...motionPart("slide", 1.5 + index * 0.35)}>
          <AmountLine label={item.replace(" King", "")} amount={amount} />
        </div>
      ))}
      <div {...motionPart("slide", 2.2)}>
        <AmountLine label="Potongan Toko Mawar 6%" amount="−Rp450.000" discount />
      </div>
      <div {...motionPart("slide", 2.65)}>
        <TotalLine className="mt-2 pt-4 pb-2 text-xl" />
      </div>
    </Note>
  );
}

// The full note in the features section. Each part appears together with its explanation.
export function DetailedExampleOrder() {
  return (
    <Note label="Contoh draf pesanan Toko Mawar, dengan sebutan barang, stok, dan tawaran stok lama. Totalnya Rp7.050.000.">
      {LINES.map(({ words, item, amount, stock }, index) => (
        <div
          key={item}
          {...motionPart("rise", 0.2 + index * 0.85, 0.1 + index * 0.5)}
          className="border-b border-border pt-4 pb-4.75"
        >
          <span className="mb-2 inline-block rounded-xl rounded-bl-sm bg-[#e4effe] px-3 py-1 text-[0.8125rem] leading-[1.4] text-[#0b4db8] md:text-xs">
            “{words}”
          </span>
          <span className="flex justify-between gap-4 text-[1.0625rem] font-semibold md:text-[0.9375rem]">
            <span>{item}</span>
            <span>{amount}</span>
          </span>
          <span className="mt-1 flex items-center justify-end gap-2 text-[0.8125rem] leading-[1.4] font-medium md:text-xs text-success">
            <CheckIcon className="size-3.5" />
            {stock}
          </span>
        </div>
      ))}
      <div
        {...motionPart("rise", 1.9, 1.1)}
        className="mt-4 mb-2 rounded-2xl bg-[#fff4e2] px-4 py-3 text-[#5c3700]"
      >
        <span className="block font-bold text-foreground">Tawaran stok lama</span>
        Sprei Laut Biru Queen, diskon 10%
      </div>
      <div {...motionPart("rise", 2.75, 1.6)}>
        <AmountLine label="Potongan Toko Mawar 6%" amount="−Rp450.000" discount />
        <TotalLine className="mt-2 pt-4 pb-2 text-xl" />
        <ExampleButton tone="primary" className="mt-3 mb-2">
          Setujui pesanan
        </ExampleButton>
      </div>
    </Note>
  );
}
