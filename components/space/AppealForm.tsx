"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { appealDecision, type SpaceState } from "@/app/actions/space";
import { openEmergencySheet } from "@/components/EmergencyButton";
import { FormMessage, buttonStyles } from "@/components/ui";
import { APPEAL_MAX } from "@/lib/space";

/** MOD-6: a short message asking an admin to look again. One per decision. */
export function AppealForm({ postId }: { postId: string }) {
  const t = useTranslations("space");
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<SpaceState, FormData>(appealDecision, { status: "idle" });

  if (state.status === "ok") return <FormMessage tone="ok">{t("appeal.sent")}</FormMessage>;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={buttonStyles.text}>
        {t("appeal.open")}
      </button>
    );
  }
  return (
    <form action={action} className="mt-2 flex flex-col gap-2">
      <input type="hidden" name="postId" value={postId} />
      <label htmlFor={`appeal-${postId}`} className="text-[13px] font-semibold">
        {t("appeal.label")}
      </label>
      <textarea
        id={`appeal-${postId}`}
        name="message"
        required
        rows={3}
        maxLength={APPEAL_MAX}
        autoComplete="off"
        className="rounded-btn border border-bd-strong bg-bg px-3 py-2 text-[14px]"
      />
      <FormMessage tone="error">{state.status === "error" && t(`errors.${state.error}`)}</FormMessage>
      <button type="submit" disabled={pending} className={buttonStyles.outline}>
        {t("appeal.submit")}
      </button>
    </form>
  );
}

export function EmergencyLink({ label }: { label: string }) {
  return (
    <button type="button" onClick={openEmergencySheet} className={buttonStyles.text}>
      {label}
    </button>
  );
}
