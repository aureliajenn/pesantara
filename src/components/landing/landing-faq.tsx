import { LandingHeading } from "@/components/landing/landing-section";
import { Reveal } from "@/components/landing/reveal";

const QUESTIONS = [
  {
    question: "Apakah AI mengirim balasan sendiri?",
    answer: "Tidak. Semua balasan baru terkirim setelah disetujui atau ditulis sales.",
  },
  {
    question: "Bagaimana kalau AI salah membaca pesanan?",
    answer:
      "Pesan asli toko selalu tampil bersama drafnya. Bagian yang belum pasti diberi tanda, dan Anda bisa mengubah atau menolaknya sebelum pesanan diproses.",
  },
  {
    question: "Apakah data toko saya aman?",
    answer:
      "Setiap toko hanya bisa melihat chat dan pesanannya sendiri. Data semua toko hanya bisa dibuka oleh sales yang sudah masuk. Kata sandi disimpan dalam bentuk acak yang tidak bisa dibaca kembali.",
  },
  {
    question: "Apakah toko perlu memasang aplikasi baru?",
    answer:
      "Tidak perlu. Toko cukup mengirim chat lewat halaman agen di browser. Akunnya bisa dibuat sendiri.",
  },
  {
    question: "Bagaimana cara mulai memakainya?",
    answer:
      "Tekan Hubungi kami, lalu isi nama usaha dan nomor WhatsApp Anda. Kami bantu menyiapkan akun sales dan daftar stoknya.",
  },
];

const BAR = "col-start-1 row-start-1 bg-primary";

export function LandingFaq() {
  return (
    <section
      id="faq"
      className="scroll-mt-20 bg-linear-to-b from-surface to-[#eaf3ff] pb-18 md:pb-24"
    >
      <div className="mx-auto grid w-full max-w-300 items-start gap-8 px-5 md:gap-12 md:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
        <LandingHeading title="FAQ" />
        <Reveal motion="rise" className="border-t border-[#c9d8ec]">
          {QUESTIONS.map(({ question, answer }, index) => (
            <details key={question} open={index === 0} className="group border-b border-[#c9d8ec]">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-xl py-4 text-[1.0625rem] leading-tight font-semibold tracking-[-0.02em] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
                  <span className={`h-0.5 w-4 ${BAR}`} />
                  <span className={`h-4 w-0.5 group-open:hidden ${BAR}`} />
                </span>
              </summary>
              <p className="pb-6 text-[0.9375rem] leading-[1.4] text-pretty text-foreground-soft md:pr-12">
                {answer}
              </p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
