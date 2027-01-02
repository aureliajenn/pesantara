import type { ReactNode } from "react";
import { Reveal } from "@/components/landing/reveal";

type LandingHeadingProps = { title: string; description?: string; className?: string };

export function LandingHeading({ title, description, className = "" }: LandingHeadingProps) {
  return (
    <Reveal motion="rise" className={className}>
      <h2 className="text-[1.625rem] leading-tight font-bold tracking-[-0.03em] text-balance md:text-[2rem]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-[1.0625rem] leading-[1.4] text-pretty text-foreground-soft">
          {description}
        </p>
      )}
    </Reveal>
  );
}

type LandingSectionProps = LandingHeadingProps & { id?: string; children: ReactNode };

export function LandingSection({
  id,
  title,
  description,
  className = "",
  children,
}: LandingSectionProps) {
  return (
    <section id={id} className={`scroll-mt-4 pb-18 md:pb-24 ${className}`}>
      <div className="mx-auto w-full max-w-300 px-5 md:px-8">
        <LandingHeading
          title={title}
          description={description}
          className="mx-auto max-w-170 text-center"
        />
        {children}
      </div>
    </section>
  );
}
