import Image from "next/image";
import { ExampleBubble } from "@/components/landing/example-bubble";
import { ExampleOrder } from "@/components/landing/example-order";
import { LandingLink } from "@/components/landing/landing-link";
import { motionPart } from "@/components/landing/motion-part";
import { Reveal } from "@/components/landing/reveal";

export function LandingHero() {
  return (
    <section className="bg-linear-to-b from-surface to-[#eaf3ff] pt-26 pb-18 md:pt-32 md:pb-24 lg:pt-36">
      <div className="mx-auto grid w-full max-w-300 items-center gap-8 px-5 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 xl:gap-8">
        <div>
          <h1 className="text-4xl leading-[1.1] font-bold tracking-[-0.03em] text-balance md:text-[2.75rem] xl:text-[3.25rem]">
            Pesanan dari chat, <span className="text-primary">langsung rapi</span>
          </h1>
          <p className="mt-4 mb-8 max-w-[30em] text-[1.0625rem] leading-[1.4] text-pretty text-foreground-soft">
            Toko memesan lewat chat seperti biasa. Pesantara menyusunnya menjadi draf pesanan yang
            siap Anda setujui.
          </p>
          <div className="flex flex-wrap gap-3">
            <LandingLink href="#hubungi" className="grow md:grow-0">
              Hubungi kami
            </LandingLink>
            <LandingLink href="#cara-kerja" variant="secondary" className="grow md:grow-0">
              Lihat cara kerja
            </LandingLink>
          </div>
        </div>
        <Reveal
          threshold={0.25}
          className="relative grid items-end pt-16 md:w-full md:max-w-160 md:grid-cols-[minmax(0,1fr)_18rem] md:pt-18 lg:max-w-none"
        >
          <Image
            src="/images/landing/hero-mascot.webp"
            alt="Maskot gajah Pesantara dengan gelembung chat"
            width={640}
            height={650}
            preload
            sizes="(min-width: 721px) 344px, 240px"
            className="mx-auto -mb-6 h-auto w-60 md:mr-0 md:mb-0 md:ml-4 md:w-[calc(100%-1rem)]"
          />
          <div
            {...motionPart("pop", 0.4)}
            className="absolute top-0 left-0 w-44 origin-bottom-right md:w-48 lg:left-1"
          >
            <ExampleBubble
              name="Toko Mawar"
              className="rounded-br-sm rounded-bl-2xl! text-[0.8125rem] shadow-[0_8px_24px_rgb(30_70_150/0.14)]!"
            >
              Mba, kirim sprei bunga biru 20, sama bedcover senja king 10
            </ExampleBubble>
          </div>
          <div {...motionPart("rise", 1.1)} className="relative md:-ml-6">
            <ExampleOrder />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
