import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button-link";

type AuthSwitchProps = { question: string; href: string; label: string; children?: ReactNode };

export function AuthSwitch({ question, href, label, children }: AuthSwitchProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-1 text-foreground-soft group-data-[audience=agent]/auth:max-lg:text-white">
      {children}
      <span className={children ? "max-lg:hidden" : ""}>{question}</span>
      <ButtonLink
        variant="ghost"
        href={href}
        className="px-3! group-data-[audience=agent]/auth:max-lg:text-white! group-data-[audience=agent]/auth:max-lg:hover:bg-white/15! lg:px-2!"
      >
        {label}
      </ButtonLink>
    </div>
  );
}
