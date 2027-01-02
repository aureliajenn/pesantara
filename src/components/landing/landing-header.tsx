import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { LandingLink } from "@/components/landing/landing-link";

export const SECTIONS = [
  { href: "#cara-kerja", label: "Cara kerja" },
  { href: "#fitur", label: "Fitur" },
  { href: "#agen", label: "Untuk agen" },
  { href: "#faq", label: "FAQ" },
];

export function LandingHeader() {
  return (
    <header className="sticky top-3 z-30 mx-3 mt-3 -mb-16 flex min-h-13 max-w-284 items-center gap-1 rounded-full bg-surface pr-1 pl-4 shadow-[0_0_0_1px_#e8eff9,0_8px_24px_rgb(50_80_140/0.1)] md:top-4 md:mx-auto md:mt-4 md:-mb-17 md:w-[calc(100%-4rem)] md:gap-2 md:pr-2 md:pl-5">
      <Link
        href="/"
        aria-label="Pesantara, ke halaman awal"
        className="mr-auto inline-flex min-h-11 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary lg:mr-0"
      >
        <Logo className="h-5.75 md:h-7" />
      </Link>
      <nav aria-label="Bagian halaman" className="mx-auto hidden gap-1 lg:flex">
        {SECTIONS.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            className="inline-flex min-h-9 items-center rounded-full px-4 text-[0.8125rem] font-medium hover:bg-[#eef4fc] focus-visible:outline-2 focus-visible:outline-primary"
          >
            {label}
          </a>
        ))}
      </nav>
      <LandingLink href="/masuk" variant="outline" compact>
        Masuk
      </LandingLink>
      <LandingLink href="#hubungi" compact>
        Hubungi kami
      </LandingLink>
    </header>
  );
}
