"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";

const ITEMS: { href: string; icon: IconName; key: "home" | "space" | "hub" | "learn" | "me" }[] = [
  { href: "/", icon: "home", key: "home" },
  { href: "/space", icon: "space", key: "space" },
  { href: "/hub", icon: "hub", key: "hub" },
  { href: "/learn", icon: "learn", key: "learn" },
  { href: "/me", icon: "me", key: "me" },
];

export function isStaffPath(pathname: string) {
  return pathname === "/staff" || pathname.startsWith("/staff/");
}

/** Leaves room for the member navigation, except on staff screens. */
export function AppFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div data-app-frame className={isStaffPath(pathname) ? "" : "pb-[84px] min-[900px]:pb-0 min-[900px]:pl-[220px]"}>
      {children}
    </div>
  );
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Bottom tab bar on phones, left sidebar from 900px (as in the prototype). */
export function MainNav({
  brand,
  label,
  labels,
}: {
  brand: string;
  label: string;
  labels: Record<(typeof ITEMS)[number]["key"], string>;
}) {
  const pathname = usePathname();
  if (isStaffPath(pathname)) return null; // staff screens have their own navigation

  return (
    <nav
      data-main-nav
      style={{ viewTransitionName: "main-nav" }}
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-20 flex rounded-t-[28px] bg-paper px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgba(43,18,69,.08)] min-[900px]:top-0 min-[900px]:right-auto min-[900px]:w-[220px] min-[900px]:flex-col min-[900px]:gap-1 min-[900px]:rounded-none min-[900px]:px-3 min-[900px]:shadow-[1px_0_0_var(--bd)]"
    >
      <Link
        href="/"
        className="hidden h-[76px] items-center px-4 font-brand text-[24px] font-bold tracking-[-0.025em] text-pd no-underline min-[900px]:mb-3 min-[900px]:flex"
      >
        {brand}
      </Link>
      {ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="group flex h-[84px] flex-1 flex-col items-center justify-center gap-[3px] text-[11px] text-mu no-underline aria-[current=page]:font-semibold aria-[current=page]:text-pd min-[900px]:h-auto min-[900px]:flex-none min-[900px]:flex-row min-[900px]:justify-start min-[900px]:gap-3 min-[900px]:rounded-full min-[900px]:px-4 min-[900px]:py-2.5 min-[900px]:text-[15px] min-[900px]:aria-[current=page]:bg-lilac"
          >
            <span className="grid h-8 w-[54px] place-items-center rounded-full transition-transform group-active:scale-90 group-aria-[current=page]:animate-pop group-aria-[current=page]:bg-lilac min-[900px]:h-auto min-[900px]:w-auto min-[900px]:group-aria-[current=page]:animate-none min-[900px]:group-aria-[current=page]:bg-transparent">
              <Icon name={item.icon} />
            </span>
            {labels[item.key]}
          </Link>
        );
      })}
    </nav>
  );
}
