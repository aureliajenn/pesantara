import type { ReactNode } from "react";

type LandingSectionProps = {
  id?: string;
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
};

export function LandingSection({
  id,
  title,
  description,
  className = "",
  children,
}: LandingSectionProps) {
  return (
    <section id={id} className={`scroll-mt-10 py-18 lg:py-24 ${className}`}>
      <div className="mx-auto w-full max-w-300 px-5 lg:px-8">
        <div className="mx-auto max-w-170 text-center">
          <h2 className="text-[1.625rem] leading-tight font-bold tracking-tight text-balance lg:text-[2rem]">
            {title}
          </h2>
          {description && (
            <p className="mt-4 text-[1.0625rem] text-pretty text-foreground-soft">{description}</p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
