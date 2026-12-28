"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./Icon";

/**
 * Bottom sheet on phones, centred dialog on desktop. Native <dialog> gives
 * focus trapping, Esc to close and an inert background for free.
 */
export function Sheet({
  open,
  onClose,
  title,
  closeLabel,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = `sheet-${title.replace(/\W+/g, "-").toLowerCase()}`;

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
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-auto mb-0 max-h-[92dvh] w-full max-w-[560px] rounded-t-[22px] bg-bg p-5 text-tx backdrop:bg-[rgba(20,8,30,.55)] min-[900px]:mb-auto min-[900px]:rounded-[22px]"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 id={titleId} className="text-[20px] font-semibold leading-tight">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-btn text-mu"
        >
          <Icon name="close" size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
