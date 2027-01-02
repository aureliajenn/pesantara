import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { IconTile } from "@/components/ui/icon-tile";

type IconRowProps = {
  href: string;
  Icon: ComponentType<{ className?: string }>;
  iconColor?: string;
  label: ReactNode;
  children: ReactNode;
  trailing?: ReactNode;
};

// One row of a short list: an icon, a small label above the main text, and a value at the end.
export function IconRow({ href, Icon, iconColor, label, children, trailing }: IconRowProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary lg:px-3 lg:py-2"
    >
      <IconTile Icon={Icon} className={iconColor} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-small text-muted">{label}</span>
        <span className="block truncate font-medium">{children}</span>
      </span>
      {trailing}
    </Link>
  );
}
