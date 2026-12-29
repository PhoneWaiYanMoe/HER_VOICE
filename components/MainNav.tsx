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
    <div data-app-frame className={isStaffPath(pathname) ? "" : "pb-20 min-[900px]:pb-0 min-[900px]:pl-[220px]"}>
      {children}
    </div>
  );
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Bottom tab bar on phones, left sidebar from 900px (as in the prototype). */
export function MainNav({ label, labels }: { label: string; labels: Record<(typeof ITEMS)[number]["key"], string> }) {
  const pathname = usePathname();
  if (isStaffPath(pathname)) return null; // staff screens have their own navigation

  return (
    <nav
      data-main-nav
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-bd bg-bg pb-[env(safe-area-inset-bottom)] min-[900px]:top-16 min-[900px]:right-auto min-[900px]:w-[220px] min-[900px]:flex-col min-[900px]:gap-1 min-[900px]:border-t-0 min-[900px]:border-r min-[900px]:p-3"
    >
      {ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="group flex flex-1 flex-col items-center gap-[3px] pt-2 pb-3 text-[11px] text-mu no-underline aria-[current=page]:font-semibold aria-[current=page]:text-pd min-[900px]:flex-none min-[900px]:flex-row min-[900px]:gap-3 min-[900px]:rounded-full min-[900px]:px-4 min-[900px]:py-2.5 min-[900px]:text-[15px] min-[900px]:aria-[current=page]:bg-tint"
          >
            <span className="grid h-[30px] w-[52px] place-items-center rounded-full transition-transform group-active:scale-90 group-aria-[current=page]:animate-pop group-aria-[current=page]:bg-tint min-[900px]:h-auto min-[900px]:w-auto min-[900px]:group-aria-[current=page]:animate-none">
              <Icon name={item.icon} />
            </span>
            {labels[item.key]}
          </Link>
        );
      })}
    </nav>
  );
}
