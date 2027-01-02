import type { ComponentType } from "react";

type IconTileProps = {
  Icon: ComponentType<{ className?: string }>;
  className?: string;
};

// The round icon in front of a list row.
export function IconTile({ Icon, className = "text-foreground-soft" }: IconTileProps) {
  return (
    <span
      className={`grid size-9 shrink-0 place-items-center rounded-full bg-tile lg:size-8 ${className}`}
    >
      <Icon className="size-4.5" />
    </span>
  );
}
