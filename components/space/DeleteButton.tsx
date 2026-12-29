"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { deleteMyPost, type SpaceState } from "@/app/actions/space";
import { Sheet } from "@/components/Sheet";
import { FormMessage, buttonStyles } from "@/components/ui";
import { MoreButton, type MoreTone } from "./ReportButton";

/** SS-7: delete your own post or reply, after a confirmation. */
export function DeleteButton({
  postId,
  backToFeed = false,
  icon,
}: {
  postId: string;
  backToFeed?: boolean;
  /** Show as the card's "⋯" button. */
  icon?: MoreTone;
}) {
  const router = useRouter();
  const t = useTranslations("space");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<SpaceState, FormData>(
    async (prev, formData) => {
      const result = await deleteMyPost(prev, formData);
      if (result.status === "ok") {
        setOpen(false);
        if (backToFeed) router.push("/space");
      }
      return result;
    },
    { status: "idle" },
  );

  return (
    <>
      {icon ? (
        <MoreButton tone={icon} label={t("delete")} onClick={() => setOpen(true)} />
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 items-center text-[13px] text-mu"
        >
          {t("delete")}
        </button>
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title={t("deleteTitle")} closeLabel={tc("close")}>
        <form action={action} className="flex flex-col gap-4">
          <p className="text-[14px] text-mu">{t("deleteLead")}</p>
          <input type="hidden" name="postId" value={postId} />
          <FormMessage tone="error">{state.status === "error" && t(`errors.${state.error}`)}</FormMessage>
          <div className="flex gap-2">
            <button type="button" onClick={() => setOpen(false)} className={`${buttonStyles.outline} flex-1`}>
              {t("cancel")}
            </button>
            <button type="submit" disabled={pending} className={`${buttonStyles.danger} flex-1`}>
              {t("delete")}
            </button>
          </div>
        </form>
      </Sheet>
    </>
  );
}
