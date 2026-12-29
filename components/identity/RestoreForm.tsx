"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { restoreIdentity, type RestoreState } from "@/app/actions/identity";
import { FormMessage, buttonStyles } from "@/components/ui";

const ERROR_KEY = { invalid: "errorInvalid", wrong: "errorWrong", rate: "errorRate" } as const;

/** ID-4. The phrase field turns off autocomplete, spellcheck and autocorrect so the phone keeps no copy. */
export function RestoreForm() {
  const t = useTranslations("identity");
  const [state, action, pending] = useActionState<RestoreState, FormData>(restoreIdentity, { status: "idle" });

  return (
    <form action={action} className="flex flex-1 flex-col gap-4">
      <label htmlFor="phrase" className="text-[14px] font-semibold">
        {t("phraseLabel")}
      </label>
      <textarea
        id="phrase"
        name="phrase"
        required
        rows={2}
        maxLength={200}
        lang="en"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-invalid={state.status === "error" || undefined}
        aria-describedby="phrase-error"
        className="rounded-group border border-transparent bg-sf px-5 py-4 text-[20px] font-semibold tracking-wide focus:border-p"
      />
      <div id="phrase-error">
        <FormMessage tone="error">{state.status === "error" && t(ERROR_KEY[state.error])}</FormMessage>
      </div>
      <p className="text-[13px] text-mu">{t("lostPhrase")}</p>
      <div className="mt-auto flex flex-col pt-4 text-center">
        <button type="submit" disabled={pending} className={buttonStyles.primary}>
          {pending ? t("restoring") : t("restore")}
        </button>
        <p className="mt-2 text-[14px] text-mu">
          {t("noPhrase")}{" "}
          <Link href="/start" className="inline-flex min-h-11 items-center font-semibold text-pd">
            {t("startLink")}
          </Link>
        </p>
      </div>
    </form>
  );
}
