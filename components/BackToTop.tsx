"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { isStaffPath } from "./MainNav";

/** Shown once the reader is about two screens down a long list. */
const SHOW_AFTER = 1400;

/**
 * A small round button above the tab bar that returns to the top of a long
 * feed, list or thread, and moves focus to the page heading for keyboard
 * and screen-reader users.
 */
export function BackToTop({ label }: { label: string }) {
  const pathname = usePathname();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => setShown(window.scrollY > SHOW_AFTER);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  if (!shown) return null;

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    const heading = document.querySelector<HTMLElement>("main h1, h1");
    if (heading) {
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label={label}
      title={label}
      className={`fixed right-4 z-20 grid size-12 animate-pop place-items-center rounded-full bg-night text-white shadow-[0_8px_24px_rgba(43,18,69,.28)] transition-[scale] active:scale-[.94] min-[900px]:right-6 min-[900px]:bottom-6 ${
        isStaffPath(pathname) ? "bottom-6" : "bottom-[calc(96px+env(safe-area-inset-bottom))]"
      }`}
    >
      <Icon name="arrow" size={22} className="-rotate-90" />
    </button>
  );
}
