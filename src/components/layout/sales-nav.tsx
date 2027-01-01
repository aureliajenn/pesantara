"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import {
  BoxIcon,
  ChatIcon,
  CustomersIcon,
  HomeIcon,
  LogOutIcon,
  MoreIcon,
  OrderIcon,
  PromotionIcon,
  SettingsIcon,
} from "@/components/icons";
import { Modal } from "@/components/ui/modal";

const NAV_ITEMS = [
  { href: "/beranda", label: "Beranda", Icon: HomeIcon },
  { href: "/chat", label: "Chat", Icon: ChatIcon },
  { href: "/pesanan", label: "Pesanan", Icon: OrderIcon },
  { href: "/pelanggan", label: "Pelanggan", Icon: CustomersIcon },
  { href: "/stok", label: "Stok", Icon: BoxIcon },
  { href: "/promosi", label: "Promosi", Icon: PromotionIcon },
  { href: "/pengaturan", label: "Pengaturan", Icon: SettingsIcon },
];
const MOBILE_ITEMS = NAV_ITEMS.slice(0, 4);
const MORE_ITEMS = NAV_ITEMS.slice(4);

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const SIDE_LINK = `flex min-h-11 items-center gap-2 rounded-full px-3 text-muted transition-colors hover:bg-background hover:text-foreground aria-[current=page]:bg-primary-soft aria-[current=page]:font-semibold aria-[current=page]:text-link lg:min-h-9 [&_svg]:size-4.5 ${FOCUS}`;
const BOTTOM_LINK = `relative flex min-h-13 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-caption text-muted data-active:bg-primary-soft data-active:font-semibold data-active:text-link ${FOCUS}`;

type SalesNavProps = {
  user: { name: string; role: string };
  unreadShops?: number;
};

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

function UnreadBadge({ count, className }: { count: number; className: string }) {
  if (count < 1) return null;
  return (
    <span
      className={`min-w-5 rounded-full bg-primary px-1 text-center text-caption leading-5 font-semibold text-on-primary ${className}`}
    >
      {count}
      <span className="sr-only"> toko dengan chat belum dibaca</span>
    </span>
  );
}

function LogoLink() {
  return (
    <Link href="/" aria-label="Pesantara, ke halaman awal" className={`rounded-lg ${FOCUS}`}>
      <Logo className="h-6" />
    </Link>
  );
}

export function SalesSidebar({ user, unreadShops = 0 }: SalesNavProps) {
  const isActive = useIsActive();

  return (
    <aside className="hidden flex-col gap-5 overflow-y-auto rounded-3xl bg-surface p-3 shadow-panel lg:flex">
      <div className="px-3 py-2">
        <LogoLink />
      </div>
      <nav aria-label="Menu utama" className="grid gap-0.5">
        {NAV_ITEMS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={SIDE_LINK}
          >
            <Icon />
            {label}
            {href === "/chat" && <UnreadBadge count={unreadShops} className="ml-auto" />}
          </Link>
        ))}
      </nav>
      <div className="mt-auto grid gap-2">
        <div className="px-3">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="text-small text-muted">{user.role}</p>
        </div>
        <Link href="/" className={`${SIDE_LINK} [&_svg]:text-danger`}>
          <LogOutIcon />
          Keluar
        </Link>
      </div>
    </aside>
  );
}

export function SalesTopBar() {
  return (
    <header className="flex h-13 shrink-0 items-center justify-between border-b border-border bg-surface pr-2 pl-4 group-has-data-conversation/shell:hidden lg:hidden">
      <LogoLink />
      <Link href="/" className={`${SIDE_LINK} [&_svg]:text-danger`}>
        <LogOutIcon />
        Keluar
      </Link>
    </header>
  );
}

export function SalesBottomNav({ unreadShops = 0 }: Pick<SalesNavProps, "unreadShops">) {
  const isActive = useIsActive();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = MORE_ITEMS.some(({ href }) => isActive(href));

  return (
    <>
      <nav
        aria-label="Menu utama"
        className="fixed inset-x-3 bottom-3 z-10 flex rounded-full bg-surface p-1 shadow-popup group-has-data-conversation/shell:hidden lg:hidden"
      >
        {MOBILE_ITEMS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            data-active={isActive(href) || undefined}
            className={BOTTOM_LINK}
          >
            <Icon />
            {label}
            {href === "/chat" && (
              <UnreadBadge count={unreadShops} className="absolute top-0.5 left-[calc(50%+6px)]" />
            )}
          </Link>
        ))}
        <button
          type="button"
          aria-haspopup="dialog"
          data-active={moreActive || undefined}
          onClick={() => setMoreOpen(true)}
          className={BOTTOM_LINK}
        >
          <MoreIcon className="size-5 stroke-3" />
          Lainnya
        </button>
      </nav>
      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="Lainnya">
        <nav aria-label="Menu lainnya" className="grid gap-0.5">
          {MORE_ITEMS.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              onClick={() => setMoreOpen(false)}
              className={SIDE_LINK}
            >
              <Icon />
              {label}
            </Link>
          ))}
        </nav>
      </Modal>
    </>
  );
}
