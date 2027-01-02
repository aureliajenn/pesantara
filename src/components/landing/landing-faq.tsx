import { ChevronDownIcon } from "@/components/icons";

const QUESTIONS = [
  {
    question: "Apakah AI mengirim balasan sendiri?",
    answer:
      "Tidak. AI hanya menyiapkan draf. Balasan, pertanyaan, dan promosi baru terkirim setelah disetujui sales.",
  },
  {
    question: "Bagaimana kalau AI salah membaca pesanan?",
    answer:
      "Pesan asli toko selalu tampil bersama drafnya. Kalau ada yang belum jelas, AI menyiapkan pertanyaan untuk toko. Anda juga bisa mengubah atau menolak drafnya sebelum pesanan diproses.",
  },
  {
    question: "Siapa yang bisa melihat data toko?",
    answer:
      "Setiap toko hanya bisa melihat chat dan pesanannya sendiri. Data semua toko hanya bisa dibuka oleh sales yang sudah masuk.",
  },
  {
    question: "Apakah toko perlu memasang aplikasi baru?",
    answer:
      "Tidak perlu. Toko cukup membuka halaman agen di browser, lalu masuk dengan nomor HP dan kata sandi.",
  },
  {
    question: "Bagaimana cara mulai memakainya?",
    answer:
      "Toko bisa membuat akun agen sendiri, lalu langsung mengirim chat ke penjual. Sales masuk dengan akun yang sudah disiapkan.",
  },
];

export function LandingFaq() {
  return (
    <section id="faq" className="scroll-mt-20 bg-linear-to-b from-surface to-primary-soft pb-18 lg:pb-24">
      <div className="mx-auto grid w-full max-w-300 gap-8 px-5 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16 lg:px-8">
        <h2 className="text-[1.625rem] leading-tight font-bold tracking-tight lg:text-[2rem]">
          Pertanyaan yang sering muncul
        </h2>
        <div className="border-t border-border-strong">
          {QUESTIONS.map(({ question, answer }, index) => (
            <details key={question} open={index === 0} className="group border-b border-border-strong">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-4 text-[1.0625rem] font-semibold focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDownIcon className="size-5 shrink-0 text-link transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-6 text-[0.9375rem] text-foreground-soft lg:pr-12">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
