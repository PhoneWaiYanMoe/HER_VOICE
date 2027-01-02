"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { reportPost, type SpaceState } from "@/app/actions/space";
import { Sheet } from "@/components/Sheet";
import { FormMessage, buttonStyles } from "@/components/ui";
import { reportReasons } from "@/lib/space";

/**
 * Text actions under a voice (Figma "Actions" row): "Report" is quiet grey,
 * or lilac inside a deep bubble; "Delete" on your own pending card is violet.
 */
export type ActionTone = "quiet" | "deep" | "link";

export const actionStyle: Record<ActionTone, string> = {
  quiet: "inline-flex min-h-11 items-center text-[13px] text-mu",
  deep: "inline-flex min-h-11 items-center text-[13px] text-on-deep-mu",
  link: "inline-flex min-h-11 items-center text-[13px] font-semibold text-pd",
};

/** SS-6: report with a reason. The database allows one report per person per item. */
export function ReportButton({ postId, tone = "quiet" }: { postId: string; tone?: ActionTone }) {
  const t = useTranslations("space");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<SpaceState, FormData>(reportPost, { status: "idle" });
  const done = state.status === "ok";

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={actionStyle[tone]}>
        {done ? t("reported") : t("report")}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("reportTitle")} closeLabel={tc("close")}>
        {done ? (
          <div className="flex flex-col gap-4">
            <FormMessage tone="ok">{t("reported")}</FormMessage>
            <button type="button" onClick={() => setOpen(false)} className={buttonStyles.mist}>
              {tc("close")}
            </button>
          </div>
        ) : (
          <form action={action} className="flex flex-col gap-3">
            <p className="text-[14px] text-mu">{t("reportLead")}</p>
            <input type="hidden" name="postId" value={postId} />
            <fieldset className="flex flex-col">
              <legend className="sr-only">{t("reportTitle")}</legend>
              {reportReasons.map((reason, i) => (
                <label key={reason} className="flex min-h-12 items-center gap-3 border-b border-lilac text-[15px]">
                  <input
                    type="radio"
                    name="reason"
                    value={reason}
                    required
                    defaultChecked={i === 0}
                    className="size-5 accent-p"
                  />
                  {t(`reasons.${reason}`)}
                </label>
              ))}
            </fieldset>
            <FormMessage tone="error">{state.status === "error" && t(`errors.${state.error}`)}</FormMessage>
            <button type="submit" disabled={pending} className={buttonStyles.primary}>
              {t("reportSubmit")}
            </button>
          </form>
        )}
      </Sheet>
    </>
  );
}
