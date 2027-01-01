import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SECTIONS } from "@/components/landing/landing-header";
import { LandingLink } from "@/components/landing/landing-link";

const ACCOUNTS = [
  { href: "/masuk", label: "Masuk sales" },
  { href: "/agen/masuk", label: "Masuk agen" },
  { href: "/agen/daftar", label: "Buat akun agen" },
];

export function LandingFooter() {
  return (
    <footer className="bg-primary-soft pb-5 lg:pb-6">
      <div className="mx-auto grid w-full max-w-300 gap-4 px-5 lg:px-8">
        <div className="grid items-center gap-x-8 overflow-clip rounded-3xl bg-linear-170 from-[#0f3f9c] to-primary px-6 pt-8 text-white md:grid-cols-[minmax(0,1fr)_16rem] lg:px-12">
          <div className="pb-8">
            <h2 className="text-[1.625rem] leading-tight font-bold tracking-tight text-balance lg:text-[2rem]">
              Chat makin ramai? Rapikan bersama Pesantara.
            </h2>
            <p className="mt-3 text-[1.0625rem] text-pretty">
              Masuk sebagai agen untuk memesan, atau sebagai sales untuk mengecek drafnya.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LandingLink
                href="/agen/daftar"
                variant="secondary"
                className="focus-visible:outline-white"
              >
                Buat akun agen
              </LandingLink>
              <Link
                href="/masuk"
                className="inline-flex min-h-11 items-center rounded-full px-6 text-[0.9375rem] font-semibold ring-1 ring-white/70 ring-inset hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Masuk sales
              </Link>
            </div>
          </div>
          <Image
            src="/images/mascot/waving.webp"
            alt=""
            width={840}
            height={840}
            sizes="256px"
            className="-mb-4 h-auto w-44 justify-self-center md:w-64"
          />
        </div>
        <div className="flex flex-wrap items-start justify-between gap-x-16 gap-y-6 rounded-3xl bg-surface p-6 lg:px-12 lg:py-8">
          <div>
            <Logo className="h-7" />
            <p className="mt-3 text-small text-muted">© 2026 Pesantara</p>
          </div>
          <nav aria-label="Tautan bawah" className="flex gap-12 lg:gap-16">
            {[
              { title: "Halaman", links: SECTIONS },
              { title: "Akun", links: ACCOUNTS },
            ].map(({ title, links }) => (
              <div key={title}>
                <p className="mb-1 text-small text-muted">{title}</p>
                <ul>
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="inline-flex min-h-11 items-center rounded text-[0.9375rem] font-medium hover:underline focus-visible:outline-2 focus-visible:outline-primary lg:min-h-8"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
