"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Logo } from "@/components/brand/logo";
import {
  BoxIcon,
  ChatIcon,
  CustomersIcon,
  HomeIcon,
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

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const SIDE_LINK = `flex min-h-11 items-center gap-2 rounded-full px-3 text-muted transition-colors hover:bg-menu-hover hover:text-[#3a465c] aria-[current=page]:bg-menu-active aria-[current=page]:font-semibold aria-[current=page]:text-on-menu-active lg:min-h-9 [&_svg]:size-4.5 aria-[current=page]:[&_svg]:text-menu-icon-active ${FOCUS}`;
const BOTTOM_LINK = `relative flex min-h-13 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-caption text-muted data-active:bg-menu-active data-active:font-semibold data-active:text-on-menu-active ${FOCUS}`;

type SalesNavProps = { unreadShops?: number };

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

function UnreadBadge({ count, className }: { count: number; className: string }) {
  if (count < 1) return null;
  return (
    <span
      className={`min-w-6 rounded-full bg-primary px-2 text-center text-caption leading-5 font-semibold text-on-primary ${className}`}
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

export function SalesSidebar({ unreadShops = 0 }: SalesNavProps) {
  const isActive = useIsActive();

  return (
    <aside className="m-2 hidden flex-col gap-5 overflow-y-auto rounded-3xl bg-surface p-3 pb-2 shadow-[0_0_0_1px_#eef1f7,0_6px_20px_rgb(50_80_140/0.07)] lg:flex">
      <div className="flex min-h-11 items-center px-3">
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
      <SignOutButton role="sales" className="mt-auto" />
    </aside>
  );
}

export function SalesTopBar() {
  return (
    <header className="flex h-13 shrink-0 items-center justify-between bg-[#f9fbfe]/94 pr-1 shadow-bar pl-4 group-has-data-conversation/shell:hidden lg:hidden">
      <LogoLink />
      <SignOutButton role="sales" />
    </header>
  );
}

export function SalesBottomNav({ unreadShops = 0 }: SalesNavProps) {
  const isActive = useIsActive();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = MORE_ITEMS.some(({ href }) => isActive(href));

  return (
    <>
      <nav
        aria-label="Menu utama"
        className="fixed inset-x-3 bottom-3 z-10 flex rounded-3xl bg-surface/80 p-1 shadow-float backdrop-blur-xl group-has-data-conversation/shell:hidden lg:hidden"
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
