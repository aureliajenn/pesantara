import { DetailedExampleOrder } from "@/components/landing/example-order";
import { LandingSection } from "@/components/landing/landing-section";
import { motionPart } from "@/components/landing/motion-part";
import { Reveal } from "@/components/landing/reveal";

// "top" puts each point beside the part of the note it explains.
const POINTS = {
  left: [
    {
      title: "Mengerti sebutan toko",
      text: "Istilah tiap toko dicocokkan dengan nama barang di stok Anda, lalu diingat untuk pesanan berikutnya.",
      top: "lg:top-20.75",
      delay: 0.4,
    },
    {
      title: "Stok lama ikut ditawarkan",
      text: "Barang yang lama di gudang ditawarkan ke toko yang biasa membelinya.",
      top: "lg:top-80.5",
      delay: 2.1,
    },
  ],
  right: [
    {
      title: "Stok jelas sebelum berjanji",
      text: "Jumlah yang tersedia tampil di tiap barang, jadi tidak ada janji yang meleset.",
      top: "lg:top-61.75",
      delay: 1.25,
    },
    {
      title: "Keputusan di tangan Anda",
      text: "Harga dan diskon sudah dihitung. Pesanan baru berjalan setelah Anda menyetujuinya.",
      top: "lg:top-121.25",
      delay: 2.95,
    },
  ],
};

const SIDES = {
  left: {
    point: "lg:pr-10 xl:pr-14",
    dot: "lg:-right-1.5 lg:left-auto",
    line: "right-0 origin-right",
  },
  right: {
    point: "lg:pl-10 xl:pl-14",
    dot: "lg:-left-1.5",
    line: "left-0 origin-left",
  },
};

function Points({ side }: { side: keyof typeof POINTS }) {
  const { point, dot, line } = SIDES[side];
  return (
    <ul className="relative grid gap-6">
      {POINTS[side].map(({ title, text, top, delay }) => (
        <li
          key={title}
          {...motionPart("fade", delay)}
          className={`lg:absolute lg:inset-x-0 ${top}`}
        >
          <Reveal
            on="narrow"
            motion="rise"
            threshold={0.3}
            className={`relative pl-7 lg:pl-0 ${point}`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-1.25 left-1 z-1 size-3 rounded-full bg-primary shadow-[0_0_0_4px_#cfe2fd] ${dot}`}
            />
            <span
              aria-hidden="true"
              {...motionPart("grow", delay)}
              className={`absolute top-2.5 hidden h-0.5 w-6 bg-primary lg:block xl:w-10 ${line}`}
            />
            <h3 className="text-[1.0625rem] leading-tight font-bold tracking-[-0.02em]">{title}</h3>
            <p className="mt-2 text-[0.9375rem] leading-[1.4] text-pretty text-foreground-soft">
              {text}
            </p>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

export function LandingFeatures() {
  return (
    <LandingSection
      id="fitur"
      title="Dari bahasa toko sampai barang siap dikirim"
      className="bg-linear-to-b from-[#eaf3ff] to-surface pt-18 md:pt-24"
    >
      <Reveal
        on="wide"
        threshold={0.3}
        className="mx-auto mt-8 grid max-w-120 gap-8 md:mt-12 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_22.5rem_minmax(0,1fr)] lg:gap-0 xl:grid-cols-[minmax(0,1fr)_25rem_minmax(0,1fr)]"
      >
        <Reveal on="narrow" threshold={0.2} className="lg:col-start-2 lg:row-start-1">
          <DetailedExampleOrder />
        </Reveal>
        <div className="grid lg:col-start-1 lg:row-start-1">
          <Points side="left" />
        </div>
        <div className="grid lg:col-start-3 lg:row-start-1">
          <Points side="right" />
        </div>
      </Reveal>
    </LandingSection>
  );
}
