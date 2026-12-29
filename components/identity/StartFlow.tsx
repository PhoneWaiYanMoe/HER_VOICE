"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { createIdentity, type CreateIdentityState } from "@/app/actions/identity";
import { Icon } from "@/components/Icon";
import { MascotAvatar } from "@/components/Mascot";
import { FormMessage, buttonStyles, stagger } from "@/components/ui";

type Who = "linh" | "mya";

/** Two dots, the current one stretched into a pill (2026-12-28 design). */
function Steps({ current, label }: { current: 1 | 2; label: string }) {
  return (
    <div role="img" aria-label={label} className="flex justify-center gap-1.5">
      {[1, 2].map((n) => (
        <span key={n} className={`h-2 rounded-full ${n === current ? "w-7 bg-p" : "w-2 bg-p-softer"}`} />
      ))}
    </div>
  );
}

/**
 * ID-1, ID-2: screen 2 "Your new name" (choose Linh or Mya, then create the
 * account) and screen 3 "Your key" (the 4 words, shown once). The phrase
 * lives only in this component's memory; it is never written to storage,
 * and leaving the page discards it.
 */
export function StartFlow({ signedInAs }: { signedInAs: string | null }) {
  const t = useTranslations("identity");
  const [who, setWho] = useState<Who>("linh");
  const [state, action, pending] = useActionState<CreateIdentityState, FormData>(createIdentity, { status: "idle" });

  if (state.status === "created") return <PhraseStep state={state} />;

  if (signedInAs) {
    return (
      <div className="my-auto flex flex-col gap-4 text-center">
        <p className="text-tx-2">{t("alreadyIn", { alias: signedInAs })}</p>
        <Link href="/" className={buttonStyles.primary}>
          {t("continue")}
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-1 flex-col text-center">
      <Steps current={1} label={t("step", { n: 1 })} />
      <div className="my-auto flex flex-col items-center py-6">
        {/* Keyed on the choice, so switching replays the pop. */}
        <MascotAvatar key={who} who={who} size={264} alive className="h-auto max-w-[62vw] animate-pop" />
        <fieldset className="mt-5 flex rounded-full bg-sf p-1">
          <legend className="sr-only">{t("chooseLabel")}</legend>
          {(["linh", "mya"] as const).map((option) => (
            <label
              key={option}
              className="flex h-11 min-w-24 cursor-pointer items-center justify-center rounded-full px-5 text-[15px] font-semibold text-mu transition-[background-color,color,scale] duration-200 active:scale-95 has-checked:bg-p has-checked:text-on-p has-focus-visible:outline-3 has-focus-visible:outline-p"
            >
              <input
                type="radio"
                name="avatar"
                value={option}
                checked={who === option}
                onChange={() => setWho(option)}
                className="sr-only"
              />
              {t(option)}
            </label>
          ))}
        </fieldset>
        <p className="mt-6 mb-1 text-[17px] text-mu">{t("hereYouAre")}</p>
        <p aria-live="polite" className="text-[48px] leading-[1.08] font-bold tracking-[-0.04em]">
          <span key={who} className="inline-block animate-rise">
            {t(who)}
          </span>
        </p>
        <p className="mt-3.5 text-[17px] text-mu">{t("onlyName")}</p>
        <p className="mt-1 text-[13px] text-mu">{t("numberNext")}</p>
      </div>
      <div className="flex flex-col gap-3">
        <FormMessage tone="error">
          {state.status === "error" && t(state.error === "busy" ? "errorBusy" : "errorFailed")}
        </FormMessage>
        <button type="submit" disabled={pending} className={buttonStyles.primary}>
          {pending ? t("creating") : t("continue")}
        </button>
      </div>
    </form>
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
    <div className="flex flex-1 flex-col">
      <Steps current={2} label={t("step", { n: 2 })} />
      <p className="mt-6 flex items-center gap-2.5 text-[15px] text-mu">
        <MascotAvatar who={state.avatar} size={36} />
        <span>{t("youAre", { alias: state.alias })}</span>
      </p>
      <h1 className="mt-4 mb-5 text-[38px] leading-[1.08] font-bold tracking-[-0.04em] whitespace-pre-line">
        {t("keyTitle")}
      </h1>

      <section
        aria-label={t("phraseTitle")}
        className="animate-rise rounded-card bg-deep px-[22px] pt-[18px] pb-[22px] text-on-deep"
      >
        <ol className="mb-3.5" aria-live="polite">
          {state.words.map((word, i) => (
            <li key={i} className="flex animate-word items-baseline gap-3.5 py-[11px]" style={stagger(i)}>
              <span className="w-3.5 text-[14px] text-on-deep-mu">{i + 1}</span>
              <span lang="en" className="text-[32px] leading-[1.2] font-bold tracking-[-0.03em]">
                {visible ? word : "••••"}
              </span>
            </li>
          ))}
        </ol>
        {!visible && <p className="sr-only">{t("hiddenWord")}</p>}
        <div className="flex gap-2">
          <button type="button" onClick={copy} className={`${buttonStyles.onDeep} flex-1`}>
            <Icon name="copy" size={18} />
            {copied ? t("copied") : t("copy")}
          </button>
          <button type="button" onClick={() => setVisible((v) => !v)} className={`${buttonStyles.onDeep} flex-1`}>
            <Icon name="eye" size={18} />
            {visible ? t("hide") : t("show")}
          </button>
        </div>
      </section>

      <p role="note" className="mt-[18px] text-[15px]">
        <b className="font-semibold">{t("writeDown")}</b>
        <br />
        <span className="text-mu">{t("hideThem")}</span>
      </p>

      <div className="mt-auto flex flex-col pt-6">
        <label className="flex min-h-[52px] items-center gap-3 font-medium">
          <input
            type="checkbox"
            checked={kept}
            onChange={(e) => setKept(e.target.checked)}
            className="size-6 accent-p"
          />
          {t("kept")}
        </label>
        {kept ? (
          <Link href="/" className={`${buttonStyles.primary} w-full`}>
            {t("enter")}
          </Link>
        ) : (
          <button type="button" disabled className={`${buttonStyles.primary} w-full`}>
            {t("enter")}
          </button>
        )}
      </div>
    </div>
  );
}
