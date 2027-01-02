"use client";

import { useEffect, useRef } from "react";
import { createDoubleEscDetector, createShakeDetector, quickExit } from "@/lib/quick-exit";

/**
 * Header "Exit" button plus a global listener: Escape twice within 700 ms
 * leaves the site, and so does shaking the phone (SAFE-1). iPhones only send
 * motion after the person allows it (Me › Device safety).
 */
export function QuickExitButton({
  label,
  ariaLabel,
  dark = false,
}: {
  label: string;
  ariaLabel: string;
  /** White text, for the night and deep violet pages. */
  dark?: boolean;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);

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
    // While one page moves over another (a view transition, under half a second)
    // the browser sends taps past the moving page. A tap on Exit must still count.
    const tapDuringTransition = (event: PointerEvent) => {
      const box = buttonRef.current?.getBoundingClientRect();
      const missed =
        event.target === document.documentElement ||
        event.target === document.body ||
        (event.target instanceof HTMLElement && "appFrame" in event.target.dataset);
      if (
        box &&
        missed &&
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom
      ) {
        quickExit();
      }
    };
    window.addEventListener("pointerdown", tapDuringTransition);
    window.addEventListener("keydown", handler);
    window.addEventListener("devicemotion", motion);
    return () => {
      window.removeEventListener("pointerdown", tapDuringTransition);
      window.removeEventListener("keydown", handler);
      window.removeEventListener("devicemotion", motion);
    };
  }, []);

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => quickExit()}
      aria-label={ariaLabel}
      className={`h-11 whitespace-nowrap rounded-full border-[1.5px] border-soft px-4 text-[13px] font-semibold transition-[scale] active:scale-95 ${
        dark ? "text-white" : "text-pd"
      }`}
    >
      {label}
    </button>
  );
}
