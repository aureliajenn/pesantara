import type { ComponentType } from "react";

type StatusTextProps = {
  text: string;
  Icon: ComponentType<{ className?: string }>;
  color: string;
  // Background for a status in the top bar of a pop-up, such as "bg-warning-soft".
  background?: string;
};

// A status as an icon with words, for tables and lists.
export function StatusText({ text, Icon, color, background }: StatusTextProps) {
  return (
    <span
      className={`inline-flex items-center align-middle gap-2 text-small font-medium ${color} ${background ? `min-h-7 rounded-full px-3 ${background}` : ""}`}
    >
      <Icon className="size-3.5" />
      {text}
    </span>
  );
}
