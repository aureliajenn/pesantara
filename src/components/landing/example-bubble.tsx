import type { ReactNode } from "react";

type ExampleBubbleProps = {
  name?: string;
  own?: boolean;
  flat?: boolean;
  className?: string;
  children: ReactNode;
};

export function ExampleBubble({
  name,
  own,
  flat,
  className = "max-w-85 text-[1.0625rem] md:text-[0.9375rem]",
  children,
}: ExampleBubbleProps) {
  return (
    <div
      className={`rounded-2xl px-4 py-3 leading-[1.4] ${
        flat ? "" : "shadow-[0_4px_16px_rgb(30_70_150/0.1)]"
      } ${
        own
          ? "justify-self-end rounded-br-sm bg-primary text-on-primary"
          : "justify-self-start rounded-bl-sm bg-surface"
      } ${className}`}
    >
      {name && (
        <span className={`mb-1 block text-xs leading-[1.4] ${own ? "" : "text-muted"}`}>
          {name}
        </span>
      )}
      {children}
    </div>
  );
}
