import type { ReactNode } from "react";

type AuthCardProps = { title: string; description: string; children: ReactNode };

// The title and form. Phones show them in a glass card on the cloth.
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <div className="grid grid-cols-1 gap-5 rounded-3xl bg-white/78 px-5 py-6 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.8),0_16px_48px_rgb(20_50_120/0.2)] backdrop-blur-xl backdrop-saturate-140 group-data-[audience=agent]/auth:bg-white/88 max-lg:[&_input:not([aria-invalid=true])]:border-[#7385a3] lg:contents">
      <div className="lg:mb-2">
        <h1 className="text-[1.375rem] leading-6 font-bold lg:text-display">{title}</h1>
        <p className="mt-4 text-emphasis text-foreground-soft max-lg:hidden">{description}</p>
      </div>
      {children}
    </div>
  );
}
