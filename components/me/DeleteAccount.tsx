"use client";

import { useActionState, useState } from "react";
import { deleteAccount, type DeleteAccountState } from "@/app/actions/identity";
import { Sheet } from "@/components/Sheet";
import { FormMessage, buttonStyles } from "@/components/ui";

type Labels = {
  button: string;
  title: string;
  lead: string;
  phrase: string;
  postsLegend: string;
  postsDelete: string;
  postsKeep: string;
  confirm: string;
  deleting: string;
  cancel: string;
  close: string;
  errors: Record<"invalid" | "wrong" | "staff" | "failed", string>;
};

/** ME-3: confirm with the recovery phrase, choose what happens to posts. */
export function DeleteAccount({ labels }: { labels: Labels }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<DeleteAccountState, FormData>(deleteAccount, { status: "idle" });

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-[50px] flex-1 items-center justify-center rounded-full bg-paper px-5 text-[15px] font-semibold text-[#b3261e] transition-[scale] active:scale-[.97]"
      >
        {labels.button}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={labels.title} closeLabel={labels.close}>
        <form action={action} className="flex flex-col gap-4">
          <p className="text-[14px] text-tx-2">{labels.lead}</p>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">{labels.phrase}</span>
            <input
              name="phrase"
              required
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={200}
              className="h-14 rounded-[22px] border-[1.5px] border-soft bg-paper px-5 text-[17px] text-tx outline-none focus:border-p"
            />
          </label>
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-sm font-semibold">{labels.postsLegend}</legend>
            <label className="flex min-h-11 items-center gap-3 text-[14px]">
              <input type="radio" name="posts" value="delete" defaultChecked className="size-5 accent-p" />
              {labels.postsDelete}
            </label>
            <label className="flex min-h-11 items-center gap-3 text-[14px]">
              <input type="radio" name="posts" value="keep" className="size-5 accent-p" />
              {labels.postsKeep}
            </label>
          </fieldset>
          <FormMessage tone="error">{state.status === "error" ? labels.errors[state.error] : undefined}</FormMessage>
          <div className="flex gap-2">
            <button type="button" onClick={() => setOpen(false)} className={`${buttonStyles.mist} flex-1`}>
              {labels.cancel}
            </button>
            <button type="submit" disabled={pending} className={`${buttonStyles.danger} flex-1`}>
              {pending ? labels.deleting : labels.confirm}
            </button>
          </div>
        </form>
      </Sheet>
    </>
  );
}
