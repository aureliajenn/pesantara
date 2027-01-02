import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";

type AuthScreenProps = {
  audience: "sales" | "agent";
  title: string;
  description: string;
  children: ReactNode;
};

const AUDIENCES = {
  sales: {
    background: "/images/backgrounds/silk-light.webp",
    logoTone: "default",
    other: { href: "/agen/masuk", label: "Masuk sebagai agen" },
  },
  agent: {
    background: "/images/backgrounds/silk-dark.webp",
    logoTone: "light",
    other: { href: "/masuk", label: "Masuk sebagai sales" },
  },
} as const;

export function AuthScreen({ audience, title, description, children }: AuthScreenProps) {
  const { background, logoTone, other } = AUDIENCES[audience];

  return (
    <main className="relative flex min-h-dvh flex-col bg-surface lg:flex-row lg:p-4">
      <div className="relative h-55 shrink-0 overflow-hidden p-5 lg:h-auto lg:flex-1 lg:rounded-4xl lg:p-8">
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
          <Logo tone={logoTone} className="h-7" />
        </Link>
      </div>
      <div className="relative -mt-8 flex flex-1 flex-col rounded-t-4xl bg-surface px-6 pt-8 pb-6 lg:mt-0 lg:rounded-none lg:px-12 lg:py-2">
        <Link
          href={other.href}
          className="absolute -top-42 right-4 inline-flex min-h-11 items-center rounded-full bg-surface px-5 font-semibold ring-1 ring-border-strong ring-inset hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:static lg:self-end"
        >
          {other.label}
        </Link>
        <div className="mx-auto grid w-full max-w-95 flex-1 content-start gap-4 lg:content-center">
          <div>
            <h1 className="text-[2rem] leading-tight font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-emphasis text-foreground-soft">{description}</p>
          </div>
          {children}
        </div>
      </div>
    </main>
  );
}
