import type { ReactNode } from "react";

type ExampleBubbleProps = { name?: string; own?: boolean; className?: string; children: ReactNode };

export function ExampleBubble({ name, own, className = "", children }: ExampleBubbleProps) {
  return (
    <div
      className={`max-w-90 rounded-2xl px-4 py-3 text-[0.9375rem] shadow-panel ${
        own ? "justify-self-end rounded-br-[5px] bg-primary text-on-primary" : "justify-self-start rounded-bl-[5px] bg-surface"
      } ${className}`}
    >
      {name && <span className="mb-1 block text-xs opacity-80">{name}</span>}
      {children}
    </div>
  );
}
