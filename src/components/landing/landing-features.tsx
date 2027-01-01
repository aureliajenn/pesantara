import { ExampleOrder } from "@/components/landing/example-order";
import { LandingSection } from "@/components/landing/landing-section";

const FEATURES = [
  {
    title: "Mengerti sebutan toko",
    text: "Istilah tiap toko dicocokkan dengan nama barang di stok Anda, lalu diingat untuk pesanan berikutnya.",
  },
  {
    title: "Stok lama ikut ditawarkan",
    text: "Barang yang lama di gudang ditawarkan ke toko yang biasa membelinya.",
  },
  {
    title: "Stok jelas sebelum berjanji",
    text: "Jumlah yang tersedia tampil di tiap barang, jadi tidak ada janji yang meleset.",
  },
  {
    title: "Keputusan di tangan Anda",
    text: "Harga dan diskon sudah dihitung. Pesanan baru berjalan setelah Anda menyetujuinya.",
  },
];

export function LandingFeatures() {
  return (
    <LandingSection
      id="fitur"
      title="Dari bahasa toko sampai barang siap dikirim"
      className="bg-linear-to-b from-primary-soft to-surface"
    >
      <div className="mx-auto mt-10 grid max-w-120 items-center gap-10 lg:mt-12 lg:max-w-none lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-16">
        <ExampleOrder detailed />
        <ul className="grid gap-x-10 gap-y-8 lg:grid-cols-2 lg:gap-y-12">
          {FEATURES.map(({ title, text }) => (
            <li key={title} className="border-l-2 border-primary pl-5">
              <h3 className="text-[1.0625rem] font-bold">{title}</h3>
              <p className="mt-2 text-[0.9375rem] text-foreground-soft">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </LandingSection>
  );
}
