import Link from "next/link";

type AuthSwitchProps = { question: string; href: string; label: string };

export function AuthSwitch({ question, href, label }: AuthSwitchProps) {
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-1 text-foreground-soft">
      {question}
      <Link
        href={href}
        className="inline-flex min-h-11 items-center rounded-full px-2 font-semibold text-link hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary lg:min-h-9"
      >
        {label}
      </Link>
    </p>
  );
}
