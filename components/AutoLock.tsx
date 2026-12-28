"use client";

import { useEffect, useRef, useState } from "react";

const ACTIVITY = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"] as const;

/**
 * SAFE-4: after `minutes` without activity, or on returning to the tab after
 * that long, cover everything with a plain "Notes" screen. It hides what is on
 * screen from someone glancing at the phone; it is not a password lock.
 */
export function AutoLock({
  minutes,
  labels,
}: {
  minutes: number;
  labels: { title: string; empty: string; continue: string };
}) {
  const [locked, setLocked] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastActive = useRef(0);

  useEffect(() => {
    if (!minutes) return;
    const limit = minutes * 60_000;
    lastActive.current = Date.now();
    const bump = () => {
      lastActive.current = Date.now();
    };
    const check = () => {
      if (Date.now() - lastActive.current >= limit) setLocked(true);
    };
    for (const name of ACTIVITY) window.addEventListener(name, bump, { passive: true });
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 5_000);
    return () => {
      for (const name of ACTIVITY) window.removeEventListener(name, bump);
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  }, [minutes]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !locked) return;
    const realTitle = document.title;
    document.title = labels.title;
    if (!dialog.open) dialog.showModal();
    return () => {
      document.title = realTitle;
      if (dialog.open) dialog.close();
    };
  }, [locked, labels.title]);

  if (!minutes) return null;
  return (
    <dialog
      ref={dialogRef}
      aria-label={labels.title}
      onCancel={(event) => event.preventDefault()}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-bg p-0 text-tx backdrop:bg-bg"
    >
      <div className="mx-auto flex h-full max-w-[560px] flex-col px-5 pt-5">
        <p className="text-[22px] font-semibold">{labels.title}</p>
        <p className="mt-10 text-center text-[14px] text-mu">{labels.empty}</p>
        <button
          type="button"
          onClick={() => {
            lastActive.current = Date.now();
            setLocked(false);
          }}
          className="mx-auto mt-4 min-h-11 px-4 text-[13px] text-mu underline"
        >
          {labels.continue}
        </button>
      </div>
    </dialog>
  );
}
