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
    <header className="sticky top-3 z-30 mx-3 mt-3 -mb-16 flex min-h-13 max-w-284 items-center gap-2 rounded-full bg-surface pr-1 pl-5 shadow-panel lg:top-4 lg:mx-auto lg:mt-4 lg:-mb-17 lg:w-[calc(100%-4rem)] lg:pr-2">
      <Link
        href="/"
        aria-label="Pesantara, ke halaman awal"
        className="mr-auto inline-flex min-h-11 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary lg:mr-0"
      >
        <Logo className="h-6 lg:h-7" />
      </Link>
      <nav aria-label="Bagian halaman" className="mx-auto hidden gap-1 lg:flex">
        {SECTIONS.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            className="inline-flex min-h-9 items-center rounded-full px-4 font-medium hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary"
          >
            {label}
          </a>
        ))}
      </nav>
      <Link
        href="/masuk"
        className="hidden min-h-11 items-center rounded-full px-5 font-semibold text-link hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary md:inline-flex lg:min-h-9"
      >
        Masuk sales
      </Link>
      {/* The agent page also links to the sales page. */}
      <LandingLink href="/agen/masuk" compact>
        Masuk<span className="hidden md:inline">&nbsp;agen</span>
      </LandingLink>
    </header>
  );
}
