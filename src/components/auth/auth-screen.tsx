import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button-link";

type AuthScreenProps = {
  audience: "sales" | "agent";
  children: ReactNode;
};

const AUDIENCES = {
  sales: {
    background: "/images/backgrounds/silk-light.webp",
    logoTone: "default",
    phone: "max-lg:bg-[#cfe2ff]",
    otherOnPhone: "max-lg:mt-3",
    other: { href: "/agen/masuk", label: "Masuk sebagai agen" },
  },
  agent: {
    background: "/images/backgrounds/silk-dark.webp",
    logoTone: "white",
    phone: "max-lg:bg-[#2c62cf]",
    otherOnPhone: "max-lg:text-white!",
    other: { href: "/masuk", label: "Masuk sebagai sales" },
  },
} as const;

// Phones show the cloth behind everything; wider screens show it beside the form.
export function AuthScreen({ audience, children }: AuthScreenProps) {
  const { background, logoTone, phone, otherOnPhone, other } = AUDIENCES[audience];

  return (
    <main
      data-audience={audience}
      className={`group/auth relative flex min-h-dvh flex-col justify-center gap-6 overflow-hidden px-4 py-6 lg:flex-row lg:gap-0 lg:bg-surface lg:p-4 ${phone}`}
    >
      <div className="flex justify-center lg:relative lg:block lg:flex-1 lg:overflow-hidden lg:rounded-4xl lg:p-8">
        <Image
          src={background}
          alt=""
          fill
          preload
          sizes="(min-width: 921px) 50vw, 100vw"
          className="object-cover"
        />
        <Link
          href="/"
          aria-label="Pesantara, ke halaman awal"
          className="relative inline-flex min-h-11 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Logo tone={logoTone} className="h-9 lg:h-7" />
        </Link>
      </div>
      <div className="relative flex flex-col lg:flex-1 lg:px-12 lg:py-6">
        <ButtonLink
          href={other.href}
          className={`order-last self-center max-lg:bg-transparent! max-lg:shadow-none! lg:order-first lg:self-end ${otherOnPhone}`}
        >
          {other.label}
        </ButtonLink>
        <div className="mx-auto grid w-full max-w-105 content-start gap-2 lg:max-w-95 lg:flex-1 lg:content-center lg:gap-4">
          {children}
        </div>
      </div>
    </main>
  );
}
