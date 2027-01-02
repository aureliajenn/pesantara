import { CheckIcon } from "@/components/icons";
import { ExampleBubble } from "@/components/landing/example-bubble";
import { LandingLink } from "@/components/landing/landing-link";

const BENEFITS = [
  "Tulis pesanan dengan kata Anda sendiri",
  "Tanya stok dan harga di chat yang sama",
  "Pantau pengiriman sampai barang tiba",
];

const CHAT = [
  { own: true, text: "Mba, kirim sprei bunga biru 20, sama bedcover senja king 10" },
  {
    text: "Sprei bunga birunya yang Melati Biru atau Mawar Biru, Kak? Ukuran King atau Queen?",
  },
  { own: true, text: "Yang melati, king" },
  {
    text: "Siap Kak. 20 Sprei Melati Biru King dan 10 Bedcover Senja King, totalnya Rp7.050.000 setelah diskon 6%.",
  },
];

export function LandingAgents() {
  return (
    <section id="agen" className="scroll-mt-20 pb-18 lg:pb-24">
      <div className="mx-auto w-full max-w-300 px-5 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl bg-linear-135 from-primary-soft to-[#a9cdfb] px-5 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:px-16 lg:py-12">
          <div>
            <h2 className="text-[1.625rem] leading-tight font-bold tracking-tight text-balance lg:text-[2rem]">
              Untuk agen, memesan semudah mengirim chat
            </h2>
            <ul className="mt-5 mb-8 grid gap-4 text-[0.9375rem]">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex gap-3">
                  <CheckIcon className="size-5 shrink-0 text-link" />
                  {benefit}
                </li>
              ))}
            </ul>
            <LandingLink href="/agen/masuk">Masuk sebagai agen</LandingLink>
          </div>
          <ol aria-label="Contoh percakapan agen dan sales" className="grid gap-3">
            {CHAT.map(({ own, text }) => (
              <li key={text} className="grid">
                <ExampleBubble name={own ? "Agen" : "Sales"} own={own}>
                  {text}
                </ExampleBubble>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
