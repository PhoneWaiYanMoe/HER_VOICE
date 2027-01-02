"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { restoreIdentity, type RestoreState } from "@/app/actions/identity";
import { FormMessage, buttonStyles } from "@/components/ui";
import { enter, PUSH } from "@/lib/motion";

const ERROR_KEY = { invalid: "errorInvalid", wrong: "errorWrong", rate: "errorRate" } as const;

/** ID-4. The phrase field turns off autocomplete, spellcheck and autocorrect so the phone keeps no copy. */
export function RestoreForm() {
  const t = useTranslations("identity");
  const [state, action, pending] = useActionState<RestoreState, FormData>(restoreIdentity, { status: "idle" });

  return (
    <form action={action} className="mt-6 flex flex-col">
      <div {...enter({ delay: 0.5, y: 30 }, "flex flex-col")}>
        <label htmlFor="phrase" className="text-[15px] font-semibold">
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
          className="mt-2 min-h-[92px] resize-none rounded-[22px] border-[1.5px] border-soft bg-paper px-5 py-4 text-[22px] leading-[1.42] font-medium tracking-[-0.01em] text-tx transition-colors focus:border-p focus:outline-none"
        />
      </div>
      <div id="phrase-error" className="mt-2">
        <FormMessage tone="error">{state.status === "error" && t(ERROR_KEY[state.error])}</FormMessage>
      </div>
      <div {...enter({ delay: 0.7, y: 50 }, "mt-2 flex flex-col")}>
        <button type="submit" disabled={pending} className={buttonStyles.primary}>
          {pending ? t("restoring") : t("restore")}
        </button>
      </div>
      <p className="mt-4 text-[14px] text-mu">
        {t("noPhrase")}{" "}
        <Link href="/start" transitionTypes={PUSH} className="font-semibold text-pd">
          {t("startLink")}
        </Link>
      </p>
      <p className="mt-2 text-[13px] leading-[1.45] text-mu">{t("lostPhrase")}</p>
    </form>
  );
}
