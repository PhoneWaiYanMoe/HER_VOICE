"use client";

import { useEffect } from "react";
import { createDoubleEscDetector, quickExit } from "@/lib/quick-exit";

/**
 * Header "Exit" button plus a global listener: Escape twice within 700 ms
 * leaves the site (SAFE-1). The shake gesture is added with the device-safety
 * work on Day 4.
 */
export function QuickExitButton({ label, ariaLabel }: { label: string; ariaLabel: string }) {
  useEffect(() => {
    const onEscape = createDoubleEscDetector();
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape" && onEscape(performance.now())) quickExit();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <button
      type="button"
      onClick={() => quickExit()}
      aria-label={ariaLabel}
      className="h-11 whitespace-nowrap rounded-btn border border-bd-strong bg-bg px-3.5 text-[13px] font-semibold text-tx"
    >
      {label}
    </button>
  );
}
