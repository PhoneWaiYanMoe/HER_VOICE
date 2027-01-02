"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./Icon";

/**
 * A native <dialog>: focus trapping, Esc to close and an inert background for
 * free. `paper` is a bottom sheet on phones and a centred box on desktop.
 * `night` is the full-screen New post screen (Figma screen 7), which drops in
 * from the top with a gentle spring.
 */
export function Sheet({
  open,
  onClose,
  title,
  closeLabel,
  tone = "paper",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  tone?: "paper" | "night";
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = `sheet-${title.replace(/\W+/g, "-").toLowerCase()}`;
  const night = tone === "night";

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-drop={night || undefined}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className={
        night
          ? "m-0 h-dvh max-h-none w-full max-w-none overflow-x-hidden overflow-y-auto bg-night p-0 text-white backdrop:bg-[rgba(20,8,30,.6)] min-[900px]:m-auto min-[900px]:h-fit min-[900px]:max-h-[92dvh] min-[900px]:max-w-[480px] min-[900px]:rounded-[40px]"
          : "m-auto mb-0 max-h-[92dvh] w-full max-w-[560px] rounded-t-[32px] bg-paper px-6 pt-6 pb-7 text-tx backdrop:bg-[rgba(20,8,30,.55)] min-[900px]:mb-auto min-[900px]:rounded-[32px]"
      }
    >
      <div className={`flex items-start justify-between gap-3 ${night ? "px-6 pt-[22px]" : "mb-4"}`}>
        <h2
          id={titleId}
          className={
            night
              ? "font-display text-[40px] leading-[0.98] font-extrabold tracking-[-0.035em] [&:lang(my)]:text-[30px] [&:lang(my)]:leading-[1.4] [&:lang(my)]:tracking-normal"
              : "font-display text-[26px] leading-[1.05] font-bold tracking-[-0.025em] [&:lang(my)]:text-[22px] [&:lang(my)]:leading-[1.5]"
          }
        >
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className={`grid size-11 shrink-0 place-items-center rounded-full ${night ? "bg-deep text-white" : "bg-mist text-pd"}`}
        >
          <Icon name="close" size={22} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
