"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./Icon";
import { WaveBand } from "./Wave";
import type { EmergencyLine } from "@/lib/emergency";
import { enter } from "@/lib/motion";

/** Other components open the sheet with this event (MOD-7: urgent disclosure). */
export const OPEN_EMERGENCY_EVENT = "hv:open-emergency";

export function openEmergencySheet() {
  window.dispatchEvent(new Event(OPEN_EMERGENCY_EVENT));
}

type Labels = {
  button: string;
  title: string;
  lead: string;
  note: string;
  close: string;
  lines: Record<EmergencyLine["labelKey"], string>;
};

/**
 * Emergency button and the full-screen "Emergency contacts" screen (Figma
 * screen 12): big red cards, one tap to call. A native <dialog>, so focus is
 * trapped and Esc closes it.
 */
export function EmergencyButton({
  labels,
  numbers,
  dark = false,
}: {
  labels: Labels;
  numbers: readonly EmergencyLine[];
  /** White pill with red text, for the night and deep violet pages. */
  dark?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = () => {
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
    };
    window.addEventListener(OPEN_EMERGENCY_EVENT, open);
    return () => window.removeEventListener(OPEN_EMERGENCY_EVENT, open);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={`h-11 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold transition-[scale] active:scale-95 ${
          dark ? "bg-white text-[#b3261e]" : "bg-[#b3261e] text-white"
        }`}
      >
        {labels.button}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="emergency-title"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current.close();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-x-hidden overflow-y-auto bg-night p-0 text-tx backdrop:bg-[rgba(20,8,30,.6)] open:flex min-[900px]:m-auto min-[900px]:h-fit min-[900px]:max-h-[92dvh] min-[900px]:max-w-[480px] min-[900px]:rounded-[40px]"
      >
        <div className="flex items-start justify-between gap-3 px-6 pt-7">
          <h2
            id="emergency-title"
            className="max-w-[260px] font-display text-[46px] leading-[0.98] font-extrabold tracking-[-0.035em] text-white [&:lang(my)]:text-[34px] [&:lang(my)]:leading-[1.4]"
          >
            {labels.title}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={labels.close}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-deep text-white"
          >
            <Icon name="close" size={22} />
          </button>
        </div>
        <WaveBand band="deep" flow="right" seconds={4} className="mt-3">
          <div className="h-28" />
        </WaveBand>
        <WaveBand band="paper" seconds={4} className="-mt-16 flex-1">
          <div className="px-5 pt-[84px] pb-8">
            <p className="mb-4 px-1 text-[16px] font-semibold text-tx">{labels.lead}</p>
            <ul className="flex flex-col gap-3">
              {numbers.map((line, i) => (
                <li key={line.number} {...enter({ delay: 0.05 + i * 0.06, y: 24 })}>
                  <a
                    href={`tel:${line.number}`}
                    className="flex min-h-[118px] items-center justify-between gap-3 rounded-[32px] bg-[#b3261e] px-[22px] text-white no-underline transition-[scale] active:scale-[.98]"
                  >
                    <span className="min-w-0 font-display text-[24px] leading-[1.05] font-bold tracking-[-0.025em] [&:lang(my)]:text-[19px] [&:lang(my)]:leading-[1.5]">
                      {labels.lines[line.labelKey]}
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="font-display text-[52px] leading-none font-extrabold tracking-[-0.035em]">
                        {line.number}
                      </span>
                      <span className="grid size-12 place-items-center rounded-full bg-white text-[#b3261e]">
                        <Icon name="phone" size={24} />
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 px-1 text-[13px] text-mu">{labels.note}</p>
          </div>
        </WaveBand>
      </dialog>
    </>
  );
}
