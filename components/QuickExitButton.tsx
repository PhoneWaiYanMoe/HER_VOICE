"use client";

import { useEffect } from "react";
import { createDoubleEscDetector, createShakeDetector, quickExit } from "@/lib/quick-exit";

/**
 * Header "Exit" button plus a global listener: Escape twice within 700 ms
 * leaves the site, and so does shaking the phone (SAFE-1). iPhones only send
 * motion after the person allows it (Me › Device safety).
 */
export function QuickExitButton({
  label,
  ariaLabel,
  onDeep = false,
}: {
  label: string;
  ariaLabel: string;
  /** Outlined white pill, for the deep violet Welcome header. */
  onDeep?: boolean;
}) {
  useEffect(() => {
    const onEscape = createDoubleEscDetector();
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape" && onEscape(performance.now())) quickExit();
    };
    const onShake = createShakeDetector();
    const motion = (event: DeviceMotionEvent) => {
      const a = event.acceleration;
      if (a && onShake(performance.now(), a.x ?? 0, a.y ?? 0, a.z ?? 0)) quickExit();
    };
    window.addEventListener("keydown", handler);
    window.addEventListener("devicemotion", motion);
    return () => {
      window.removeEventListener("keydown", handler);
      window.removeEventListener("devicemotion", motion);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => quickExit()}
      aria-label={ariaLabel}
      className={`h-11 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold ${
        onDeep ? "border border-[#a98bcb] text-white" : "bg-tint text-pd"
      }`}
    >
      {label}
    </button>
  );
}
