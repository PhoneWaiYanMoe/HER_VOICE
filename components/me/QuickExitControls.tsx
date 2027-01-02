"use client";

import { useSyncExternalStore, useState } from "react";
import { quickExit } from "@/lib/quick-exit";

type MotionPermission = { requestPermission?: () => Promise<"granted" | "denied"> };

/** iOS (and some newer browsers) only let a page read motion after a tap and a permission prompt. */
function needsMotionPermission(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof (window.DeviceMotionEvent as MotionPermission | undefined)?.requestPermission === "function"
  );
}

/** SAFE-1 row actions on Me: try quick exit, and turn on shake on iPhone. */
export function QuickExitControls({
  tryLabel,
  shakeLabel,
  shakeOnLabel,
}: {
  tryLabel: string;
  shakeLabel: string;
  shakeOnLabel: string;
}) {
  const needsPermission = useSyncExternalStore(
    () => () => {},
    needsMotionPermission,
    () => false,
  );
  const [shakeOn, setShakeOn] = useState(false);

  return (
    <div className="flex shrink-0 flex-col items-end gap-0.5">
      <button
        type="button"
        onClick={() => quickExit()}
        className="h-[42px] rounded-full bg-lilac px-4 text-[13px] font-semibold whitespace-nowrap text-pd transition-[scale] active:scale-95"
      >
        {tryLabel}
      </button>
      {needsPermission &&
        (shakeOn ? (
          <span className="text-[12px] text-mu" role="status">
            {shakeOnLabel}
          </span>
        ) : (
          <button
            type="button"
            onClick={async () => {
              const result = await (window.DeviceMotionEvent as MotionPermission).requestPermission?.();
              setShakeOn(result === "granted");
            }}
            className="min-h-11 text-[12px] font-semibold text-pd"
          >
            {shakeLabel}
          </button>
        ))}
    </div>
  );
}
