"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { createIdentity, type CreateIdentityState } from "@/app/actions/identity";
import { MascotAvatar } from "@/components/Mascot";
import { FormMessage, buttonStyles } from "@/components/ui";

function Steps({ current, label }: { current: 1 | 2; label: string }) {
  return (
    <div role="img" aria-label={label} className="flex gap-1.5">
      <span className="h-1 flex-1 rounded-sm bg-p" />
      <span className={`h-1 flex-1 rounded-sm ${current === 2 ? "bg-p" : "bg-chip"}`} />
    </div>
  );
}

/**
 * ID-1, ID-2: choose a companion → create the account → show the phrase once.
 * The phrase lives only in this component's memory; it is never written to
 * storage, and leaving the page discards it.
 */
export function StartFlow({ signedInAs }: { signedInAs: string | null }) {
  const t = useTranslations("identity");
  const th = useTranslations("home");
  const [state, action, pending] = useActionState<CreateIdentityState, FormData>(createIdentity, { status: "idle" });

  if (state.status === "created") return <PhraseStep state={state} />;

  if (signedInAs) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-tx-2">{t("alreadyIn", { alias: signedInAs })}</p>
        <Link href="/space" className={buttonStyles.primary}>
          {t("goToSpace")}
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-7">
      <Steps current={1} label={t("step", { n: 1 })} />
      <div>
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.025em]">{t("startTitle")}</h1>
        <p className="mt-1 text-mu">{t("startLead")}</p>
      </div>
      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="sr-only">{t("startTitle")}</legend>
        {(["linh", "mya"] as const).map((who) => (
          <label
            key={who}
            className="flex cursor-pointer flex-col items-center gap-2 rounded-panel border-2 border-bd bg-sf p-4 text-center has-checked:border-p has-checked:bg-tint has-focus-visible:outline-3 has-focus-visible:outline-p"
          >
            <input type="radio" name="avatar" value={who} defaultChecked={who === "linh"} className="sr-only" />
            <MascotAvatar who={who} size={72} />
            <span className="font-semibold">{t(who)}</span>
            <span className="text-[12px] text-mu">{t(`${who}Desc`)}</span>
          </label>
        ))}
      </fieldset>
      <div className="flex flex-col gap-3">
        <button type="submit" disabled={pending} className={buttonStyles.primary}>
          {pending ? t("creating") : t("create")}
        </button>
        <FormMessage tone="error">
          {state.status === "error" && t(state.error === "busy" ? "errorBusy" : "errorFailed")}
        </FormMessage>
        <p className="text-center text-[14px] text-mu">
          <Link href="/restore" className="font-semibold text-pd">
            {th("haveRecovery")}
          </Link>
        </p>
      </div>
      <WhyNoEmail />
    </form>
  );
}

function WhyNoEmail() {
  const t = useTranslations("identity");
  return (
    <details className="border-t border-bd pt-3.5 text-[13px] text-mu">
      <summary className="min-h-6 cursor-pointer font-semibold text-tx">{t("whyTitle")}</summary>
      <p className="mt-1">{t("whyBody")}</p>
    </details>
  );
}

function PhraseStep({ state }: { state: Extract<CreateIdentityState, { status: "created" }> }) {
  const t = useTranslations("identity");
  const [visible, setVisible] = useState(true);
  const [copied, setCopied] = useState(false);
  const [kept, setKept] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(state.words.join(" "));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the words are on screen to write down.
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <Steps current={2} label={t("step", { n: 2 })} />
      <div>
        <div className="mb-2.5 flex items-center gap-3.5">
          <MascotAvatar who={state.avatar} size={56} />
          <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.025em]">
            {t("youAre", { alias: state.alias })}
          </h1>
        </div>
        <p className="text-mu">{t("youAreLead")}</p>
      </div>

      <section aria-labelledby="rp" className="rounded-panel bg-sf">
        <div className="p-5">
          <h2 id="rp" className="text-[16px] font-semibold">
            {t("phraseTitle")}
          </h2>
          <p className="mt-1 mb-3.5 text-[13px] text-mu">{t("phraseLead")}</p>
          <ol className="grid grid-cols-2 gap-2" aria-live="polite">
            {state.words.map((word, i) => (
              <li key={i} className="rounded-btn bg-bg px-3.5 py-3 font-semibold" lang="en">
                <span className="inline-block w-5 text-[13px] font-normal text-mu">{i + 1}</span>
                {visible ? word : <span className="text-mu">••••</span>}
              </li>
            ))}
          </ol>
          {!visible && <p className="sr-only">{t("hiddenWord")}</p>}
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={copy} className={`${buttonStyles.outline} flex-1`}>
              {copied ? t("copied") : t("copy")}
            </button>
            <button type="button" onClick={() => setVisible((v) => !v)} className={`${buttonStyles.outline} flex-1`}>
              {visible ? t("hide") : t("show")}
            </button>
          </div>
        </div>
        <div role="note" className="flex gap-3 border-t border-bd px-5 py-4 text-[13px]">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-pd"
            aria-hidden="true"
          >
            <path d="M12 3l10 18H2z" />
            <path d="M12 10v5M12 18v.5" />
          </svg>
          <span>
            <b className="font-semibold">{t("warningStrong")}</b> {t("warning")}
          </span>
        </div>
      </section>

      <div>
        <label className="mb-2 flex min-h-11 items-center gap-3 text-[14px]">
          <input
            type="checkbox"
            checked={kept}
            onChange={(e) => setKept(e.target.checked)}
            className="size-5 accent-p"
          />
          {t("kept")}
        </label>
        {kept ? (
          <Link href="/space" className={`${buttonStyles.primary} w-full`}>
            {t("enter")}
          </Link>
        ) : (
          <button type="button" disabled className={`${buttonStyles.primary} w-full`}>
            {t("enter")}
          </button>
        )}
      </div>
      <WhyNoEmail />
    </div>
  );
}
