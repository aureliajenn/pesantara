import type { ReactNode } from "react";
import { CheckIcon } from "@/components/icons";

const TONES = {
  primary: "bg-primary text-on-primary",
  plain: "bg-surface text-foreground shadow-control",
  danger: "bg-surface text-[#b00018] shadow-control",
};

type ExampleButtonProps = { tone: keyof typeof TONES; className?: string; children: ReactNode };

// A picture of a button. It cannot be pressed.
export function ExampleButton({ tone, className = "", children }: ExampleButtonProps) {
  return (
    <span
      className={`flex min-h-11 items-center justify-center gap-2 rounded-full text-[0.9375rem] font-semibold md:text-[0.8125rem] ${TONES[tone]} ${className}`}
    >
      {tone === "primary" && <CheckIcon className="size-4.5" />}
      {children}
    </span>
  );
}
