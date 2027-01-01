import Image from "next/image";
import { ExampleBubble } from "@/components/landing/example-bubble";
import { ExampleOrder } from "@/components/landing/example-order";
import { LandingLink } from "@/components/landing/landing-link";

export function LandingHero() {
  return (
    <section className="bg-linear-to-b from-surface to-primary-soft pt-28 pb-18 lg:pt-36 lg:pb-24">
      <div className="mx-auto grid w-full max-w-300 items-center gap-10 px-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:px-8">
        <div>
          <h1 className="text-4xl leading-[1.1] font-bold tracking-tight text-balance md:text-5xl">
            Pesanan dari chat, <span className="text-primary">langsung rapi</span>
          </h1>
          <p className="mt-4 max-w-[30em] text-[1.0625rem] text-pretty text-foreground-soft">
            Toko memesan lewat chat seperti biasa. Pesantara menyusunnya menjadi draf pesanan yang
            siap Anda setujui.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LandingLink href="/agen/daftar" className="grow md:grow-0">
              Buat akun agen
            </LandingLink>
            <LandingLink href="#cara-kerja" variant="secondary" className="grow md:grow-0">
              Lihat cara kerja
            </LandingLink>
          </div>
        </div>
        <div className="grid items-end justify-items-center gap-4 md:grid-cols-[minmax(0,1fr)_19rem] lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="grid w-full max-w-80 justify-items-center">
            <ExampleBubble name="Toko Mawar" className="max-w-60">
              Mba, kirim sprei bunga biru 20, sama bedcover senja king 10
            </ExampleBubble>
            <Image
              src="/images/mascot/excited.webp"
              alt="Maskot gajah Pesantara dengan gelembung chat"
              width={840}
              height={840}
              preload
              sizes="320px"
              className="h-auto w-60 md:w-full"
            />
          </div>
          <ExampleOrder />
        </div>
      </div>
    </section>
  );
}
