import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button-link";

type HomeSectionProps = {
  title: string;
  href: string;
  linkLabel: string;
  className?: string;
  children: ReactNode;
};

export function HomeSection({
  title,
  href,
  linkLabel,
  className = "",
  children,
}: HomeSectionProps) {
  return (
    <section className={`flex flex-col gap-1 ${className}`}>
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-heading font-bold tracking-[-0.01em]">{title}</h2>
        <ButtonLink href={href} variant="ghost" aria-label={linkLabel} className="px-2!">
          Lihat semua
        </ButtonLink>
      </header>
      {children}
    </section>
  );
}
