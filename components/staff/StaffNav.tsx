"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; count?: number };

function NavLink({ item }: { item: Item }) {
  const pathname = usePathname();
  const active = item.href === "/staff" ? pathname === "/staff" : pathname.startsWith(item.href);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className="flex min-h-11 items-center justify-between rounded-btn px-3 text-[14px] text-tx no-underline aria-[current=page]:bg-tint aria-[current=page]:font-semibold aria-[current=page]:text-pd"
    >
      {item.label}
      {item.count ? <span className="text-mu tabular-nums">{item.count}</span> : null}
    </Link>
  );
}

/** Staff sidebar (mockup 6). Admin links are shown only to admins; the pages check again. */
export function StaffNav({
  label,
  items,
  adminLabel,
  adminItems,
  adminNote,
}: {
  label: string;
  items: Item[];
  adminLabel: string;
  adminItems: Item[] | null;
  adminNote: string | null;
}) {
  return (
    <nav aria-label={label} className="flex flex-col gap-0.5">
      {items.map((item) => (
        <NavLink key={item.href} item={item} />
      ))}
      {adminItems && (
        <>
          <span className="mx-3 mt-4 mb-1 text-[12px] font-semibold text-mu">{adminLabel}</span>
          {adminNote ? (
            <Link href="/staff/verify" className="mx-3 text-[13px] font-semibold text-pd">
              {adminNote}
            </Link>
          ) : (
            adminItems.map((item) => <NavLink key={item.href} item={item} />)
          )}
        </>
      )}
    </nav>
  );
}
