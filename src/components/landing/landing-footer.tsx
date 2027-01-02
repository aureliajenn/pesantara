import Link from "next/link";
import { Logo, LogoTile } from "@/components/brand/logo";
import { SECTIONS } from "@/components/landing/landing-header";
import { LandingLink } from "@/components/landing/landing-link";

const LINK_GROUPS = [
  { title: "Halaman", links: SECTIONS },
  {
    title: "Masuk",
    links: [
      { href: "/masuk", label: "Masuk sales" },
      { href: "/agen/masuk", label: "Masuk agen" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="bg-[#eaf3ff] pb-6">
      <div className="mx-auto grid w-full max-w-300 gap-4 px-5 md:px-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-linear-170 from-[#0f3f9c] to-primary p-6 text-[1.0625rem] leading-[1.4] text-white lg:gap-12">
          <Logo tone="light" className="h-7" />
          <p>
            <span className="block font-semibold">Pesanan dari chat,</span>
            langsung rapi.
          </p>
        </div>
        <div className="relative grid gap-x-8 gap-y-4 rounded-3xl bg-surface p-5 md:grid-cols-[minmax(0,1fr)_16.5rem] md:p-6">
          <nav aria-label="Tautan bawah" className="flex gap-12 md:gap-16">
            {LINK_GROUPS.map(({ title, links }) => (
              <div key={title}>
                <p className="mb-2 text-[0.8125rem] leading-[1.4] text-muted">{title}</p>
                <ul>
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="inline-flex min-h-11 items-center rounded-sm text-[0.9375rem] font-medium hover:underline focus-visible:outline-2 focus-visible:outline-primary md:min-h-7"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <LogoTile className="absolute -top-6 right-5 size-20 -rotate-10 md:-top-8 md:right-8 md:size-28" />
          <div className="grid justify-items-start gap-3 self-end text-[1.0625rem] leading-[1.4] md:row-span-2">
            <p>
              <span className="block text-muted">Chat makin ramai?</span>
              <span className="font-semibold">Rapikan bersama Pesantara.</span>
            </p>
            <LandingLink href="#hubungi">Hubungi kami</LandingLink>
          </div>
          <p className="self-end text-xs leading-[1.4] text-muted">© 2026 Pesantara</p>
        </div>
      </div>
    </footer>
  );
}
