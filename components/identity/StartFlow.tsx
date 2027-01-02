"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { createIdentity, type CreateIdentityState } from "@/app/actions/identity";
import { Headline } from "@/components/Headline";
import { Icon } from "@/components/Icon";
import { MascotAvatar } from "@/components/Mascot";
import { WaveBand, WaveRing, type Band } from "@/components/Wave";
import { FormMessage, buttonStyles, display, heading } from "@/components/ui";
import { enter } from "@/lib/motion";

type Who = "linh" | "mya";

/** Two bars, filled up to the current step (Figma). */
function Steps({ current, label }: { current: 1 | 2; label: string }) {
  return (
    <div role="img" aria-label={label} className="flex gap-2 px-6">
      {[1, 2].map((n) => (
        <span
          key={n}
          className={`h-[5px] flex-1 rounded-full transition-colors duration-500 ${n <= current ? "bg-p" : "bg-soft"}`}
        />
      ))}
    </div>
  );
}

/**
 * ID-1, ID-2: screen 2 "Choose how you appear" and screen 3 "Your recovery
 * phrase" (Figma, 2026-12-29). The phrase lives only in this component's
 * memory; it is never written to storage, and leaving the page discards it.
 */
export function StartFlow({ signedInAs }: { signedInAs: string | null }) {
  const t = useTranslations("identity");
  const [who, setWho] = useState<Who>("linh");
  // The first rings wait for the portraits; after a choice they redraw at once.
  const [touched, setTouched] = useState(false);
  const [state, action, pending] = useActionState<CreateIdentityState, FormData>(createIdentity, { status: "idle" });

  if (state.status === "created") return <PhraseStep state={state} />;

  if (signedInAs) {
    return (
      <div className="mx-auto my-auto flex w-full max-w-[560px] flex-col gap-4 px-6 text-center">
        <p className="text-tx-2">{t("alreadyIn", { alias: signedInAs })}</p>
        <Link href="/space" className={buttonStyles.primary}>
          {t("goToSpace")}
        </Link>
      </div>
    );
  }

  return (
    <form
      action={action}
      className="flex flex-1 flex-col pt-2 wide:grid wide:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] wide:items-center wide:gap-10 wide:pb-16"
    >
      <div>
        <Steps current={1} label={t("step", { n: 1 })} />
        <h1
          className={`${display} mt-[18px] max-w-[320px] px-6 text-[50px] wide:mt-9 wide:max-w-[460px] wide:text-[84px] [&:lang(my)]:text-[34px] wide:[&:lang(my)]:text-[50px]`}
        >
          <Headline total={0.9} blur={8}>
            {t("startTitle")}
          </Headline>
        </h1>
        <p className="mt-3 wide:max-w-[46ch] px-6 text-[16px] leading-[1.45] text-mu wide:mt-5 wide:text-[18px]">
          {t("startLead")}
        </p>
      </div>

      <div className="flex flex-1 flex-col">
        <fieldset className="mt-6 grid grid-cols-2 gap-1 px-2 wide:mt-0 wide:gap-6">
          <legend className="sr-only">{t("chooseLabel")}</legend>
          {(["linh", "mya"] as const).map((option, i) => {
            const selected = who === option;
            return (
              <label
                key={option}
                className="group flex cursor-pointer flex-col items-center text-center has-focus-visible:[&>span:first-of-type]:outline-3 has-focus-visible:[&>span:first-of-type]:outline-p"
              >
                <input
                  type="radio"
                  name="avatar"
                  value={option}
                  checked={selected}
                  onChange={() => {
                    setWho(option);
                    setTouched(true);
                  }}
                  className="sr-only"
                />
                <span className="relative grid aspect-square w-full max-w-[180px] place-items-center wide:max-w-[270px] rounded-full">
                  <WaveRing chosen={selected} turn={i ? "right" : "left"} delay={touched ? 0 : 0.9 + i * 0.2} />
                  <span
                    {...enter(
                      { delay: 0.35 + i * 0.15, scale: 0.3, move: 0.8, fade: 0.25, spring: true },
                      "block w-[78%]",
                    )}
                  >
                    <MascotAvatar
                      who={option}
                      size={140}
                      alive={option === "mya"}
                      className="h-auto w-full transition-transform duration-300 group-active:scale-95"
                    />
                  </span>
                  {selected && (
                    <span
                      {...enter(
                        { delay: touched ? 0.3 : 2.2, scale: 0, move: 0.6, fade: false, spring: true },
                        "absolute right-[6%] bottom-[16%] grid size-8 place-items-center rounded-full bg-gold text-[#211a2b]",
                      )}
                    >
                      <Icon name="check" size={20} strokeWidth={2.4} />
                    </span>
                  )}
                </span>
                <span className={`${heading} mt-3 text-[30px] wide:mt-5 wide:text-[38px]`}>{t(option)}</span>
                <span className="mt-1 max-w-[150px] text-[13px] leading-[1.45] text-mu wide:max-w-[220px] wide:text-[15px]">
                  {t(`${option}Desc`)}
                </span>
              </label>
            );
          })}
        </fieldset>

        <div className="mt-auto flex flex-col gap-3 px-6 pt-8 wide:mt-4">
          <FormMessage tone="error">
            {state.status === "error" && t(state.error === "busy" ? "errorBusy" : "errorFailed")}
          </FormMessage>
          <div {...enter({ delay: 1.6, y: 50 }, "flex flex-col")}>
            <button type="submit" disabled={pending} className={buttonStyles.primary}>
              {pending ? t("creating") : t("create")}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

/** Each word sits on its own band of light, darkest first (Figma screen 3). */
const WORD_BANDS: Band[] = ["night", "deep", "violet", "soft"];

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
    <div
      data-phrase-step
      // Wide screens: the phrase stands on the right, everything to read and do on the left.
      className="flex flex-1 flex-col pt-2 wide:grid wide:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] wide:grid-rows-[auto_1fr] wide:gap-x-10"
    >
      <div>
        <Steps current={2} label={t("step", { n: 2 })} />
        <div className="mt-[18px] flex items-center gap-4 px-6">
          <MascotAvatar who={state.avatar} size={60} />
          <h1 className={`${display} text-[36px] [&:lang(my)]:text-[26px]`}>
            <Headline>{t("youAre", { alias: state.alias })}</Headline>
          </h1>
        </div>
        <p className="mt-3 px-6 text-[14px] leading-[1.45] text-mu">{t("youAreLead")}</p>
        <h2 className={`${heading} mt-6 px-6 text-[24px]`}>{t("phraseTitle")}</h2>
        <p className="mt-1.5 px-6 text-[14px] leading-[1.45] text-mu">{t("phraseLead")}</p>
      </div>

      <section aria-label={t("phraseTitle")} className="mt-4 wide:col-start-2 wide:row-span-2 wide:mt-0 wide:px-6">
        <ol aria-live="polite" className="wide:overflow-hidden wide:rounded-b-[40px]">
          {state.words.map((word, i) => {
            const band = WORD_BANDS[i % WORD_BANDS.length];
            const light = band === "soft";
            const fromLeft = i % 2 === 0;
            const delay = 0.56 + i * 0.16;
            return (
              <li key={i} className={i ? "-mt-[43px]" : undefined}>
                {/* Bands sweep in from alternating sides, each word half a second behind its band. */}
                <WaveBand band={band} entrance={{ delay, x: fromLeft ? -780 : 390, move: 0.9, fade: false }}>
                  <div
                    {...enter(
                      { delay: delay + 0.5, lag: 0.5, x: fromLeft ? -50 : 50, move: 0.6, fade: 0.3 },
                      `flex h-[123px] items-baseline gap-[18px] px-6 pt-[46px] wide:h-[166px] wide:px-9 wide:pt-[58px] ${light ? "text-tx" : "text-white"}`,
                    )}
                  >
                    <span className="w-3 text-[15px] font-semibold">{i + 1}</span>
                    <span lang="en" className={`${display} text-[38px] wide:text-[56px]`}>
                      {visible ? word : "••••"}
                    </span>
                  </div>
                </WaveBand>
              </li>
            );
          })}
        </ol>
        {!visible && <p className="sr-only">{t("hiddenWord")}</p>}
      </section>

      {/* Beside the phrase it is not the next band, so its wave goes. */}
      <WaveBand
        band="mist"
        className="-mt-[43px] flex-1 wide:col-start-1 wide:row-start-2 wide:mt-0 wide:[&>div:first-child]:hidden"
      >
        <div className="flex flex-col px-6 pt-[67px] wide:pt-5">
          <div className="flex gap-2">
            <div {...enter({ delay: 1.8, y: 24 }, "flex flex-1")}>
              <button type="button" onClick={copy} className={`${buttonStyles.paper} flex-1`}>
                <Icon name="copy" size={18} />
                {copied ? t("copied") : t("copy")}
              </button>
            </div>
            <div {...enter({ delay: 1.9, y: 24 }, "flex flex-1")}>
              <button type="button" onClick={() => setVisible((v) => !v)} className={`${buttonStyles.paper} flex-1`}>
                <Icon name="eye" size={18} />
                {visible ? t("hide") : t("show")}
              </button>
            </div>
          </div>

          <p role="note" className="mt-6 text-[15px] font-semibold">
            {t("warningStrong")}
          </p>
          <p className="mt-1 text-[14px] leading-[1.45] text-mu">{t("warning")}</p>

          <label className="mt-5 flex min-h-11 cursor-pointer items-center gap-3 text-[15px] font-semibold">
            <input
              type="checkbox"
              checked={kept}
              onChange={(e) => setKept(e.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="grid size-[26px] shrink-0 place-items-center rounded-[7px] border-2 border-soft bg-paper text-white transition-colors peer-checked:border-p peer-checked:bg-p peer-focus-visible:outline-3 peer-focus-visible:outline-p"
            >
              {kept && <Icon name="check" size={18} strokeWidth={2.4} />}
            </span>
            {t("kept")}
          </label>

          <div {...enter({ delay: 2.2, y: 50 }, "mt-3 flex flex-col")}>
            {kept ? (
              <Link href="/space" className={buttonStyles.primary}>
                {t("enter")}
              </Link>
            ) : (
              <button type="button" disabled className={buttonStyles.primary}>
                {t("enter")}
              </button>
            )}
          </div>

          <h2 className="mt-7 text-[15px] font-semibold">{t("whyTitle")}</h2>
          <p className="mt-1 text-[13px] leading-[1.45] text-mu">{t("whyBody")}</p>
        </div>
      </WaveBand>
    </div>
  );
}
