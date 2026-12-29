"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./Icon";
import type { EmergencyLine } from "@/lib/emergency";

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

/** Emergency button + sheet. Uses the native <dialog> for focus trapping and Esc. */
export function EmergencyButton({
  labels,
  numbers,
  onDeep = false,
}: {
  labels: Labels;
  numbers: readonly EmergencyLine[];
  /** White pill with red text, for the deep violet Welcome header. */
  onDeep?: boolean;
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
        className={`h-11 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold ${
          onDeep ? "bg-white text-[#b3261e]" : "bg-al text-on-al"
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
        className="m-auto mb-0 w-full max-w-[520px] rounded-t-[22px] border-t-[6px] border-al bg-bg p-5 text-tx backdrop:bg-[rgba(20,8,30,.55)] min-[900px]:mb-auto min-[900px]:rounded-[22px]"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="emergency-title" className="text-[22px] font-semibold leading-tight">
            {labels.title}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={labels.close}
            className="grid size-11 shrink-0 place-items-center rounded-btn text-mu"
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        <p className="mb-3 text-mu">{labels.lead}</p>
        <ul className="flex flex-col gap-2">
          {numbers.map((line) => (
            <li key={line.number}>
              <a
                href={`tel:${line.number}`}
                className="flex min-h-14 items-center justify-between gap-3 rounded-btn border border-bd bg-sf px-4 no-underline"
              >
                <span className="font-semibold text-tx">{labels.lines[line.labelKey]}</span>
                <span className="flex items-center gap-2 text-[22px] font-bold text-al">
                  <Icon name="phone" size={18} />
                  {line.number}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] text-mu">{labels.note}</p>
      </dialog>
    </>
  );
}
