"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { reportPost, type SpaceState } from "@/app/actions/space";
import { Icon } from "@/components/Icon";
import { Sheet } from "@/components/Sheet";
import { FormMessage, buttonStyles } from "@/components/ui";
import { reportReasons } from "@/lib/space";

/** SS-6: report with a reason. The database allows one report per person per item. */
export function ReportButton({ postId, icon }: { postId: string; icon?: MoreTone }) {
  const t = useTranslations("space");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<SpaceState, FormData>(reportPost, { status: "idle" });
  const done = state.status === "ok";

  return (
    <>
      {icon ? (
        <MoreButton tone={icon} label={done ? t("reported") : t("report")} onClick={() => setOpen(true)} />
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 items-center text-[13px] text-mu"
        >
          {done ? t("reported") : t("report")}
        </button>
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title={t("reportTitle")} closeLabel={tc("close")}>
        {done ? (
          <div className="flex flex-col gap-4">
            <FormMessage tone="ok">{t("reported")}</FormMessage>
            <button type="button" onClick={() => setOpen(false)} className={buttonStyles.outline}>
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
                <label key={reason} className="flex min-h-12 items-center gap-3 border-b border-bd text-[14px]">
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

export type MoreTone = "default" | "deep";

/** The "⋯" button at the top right of a post card (2026-12-28 design). */
export function MoreButton({ tone, label, onClick }: { tone: MoreTone; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`-mr-2.5 grid size-11 shrink-0 place-items-center rounded-full ${
        tone === "deep" ? "text-on-deep-mu" : "text-mu"
      }`}
    >
      <Icon name="more" size={22} />
    </button>
  );
}
