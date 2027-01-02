import { ButtonLink } from "@/components/ui/button-link";

type AuthSwitchProps = { question: string; href: string; label: string };

export function AuthSwitch({ question, href, label }: AuthSwitchProps) {
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-1 text-foreground-soft">
      {question}
      <ButtonLink variant="ghost" href={href} className="px-2!">
        {label}
      </ButtonLink>
    </p>
  );
}
