"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { createPost, createReply, type SpaceState } from "@/app/actions/space";
import { openEmergencySheet } from "@/components/EmergencyButton";
import { Icon } from "@/components/Icon";
import { Sheet } from "@/components/Sheet";
import { WaveLine } from "@/components/Wave";
import { FormMessage, buttonStyles, chips } from "@/components/ui";
import { locales } from "@/i18n/config";
import { enter } from "@/lib/motion";
import { POST_MAX, REPLY_MAX, tags } from "@/lib/space";

function resultMessage(state: SpaceState): "postedUrgent" | "postedPending" | "postedPublished" | null {
  if (state.status !== "ok") return null;
  if (state.urgent) return "postedUrgent";
  return state.postStatus === "published" ? "postedPublished" : "postedPending";
}

type Tone = "night" | "mist";

/** Per tone: the New post screen is night; the reply form sits on a mist wave. */
const TONE = {
  night: {
    field:
      "min-h-[150px] w-full resize-none bg-transparent px-6 font-display text-[31px] leading-[1.18] font-extrabold tracking-[-0.035em] text-white placeholder:text-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-deep [&:lang(my)]:text-[24px] [&:lang(my)]:leading-[1.6] [&:lang(my)]:tracking-normal",
    note: "text-on-deep-mu",
    legend: "text-white",
    chip: chips.night,
  },
  mist: {
    field:
      "min-h-[100px] w-full resize-y rounded-[22px] border-[1.5px] border-soft bg-paper px-5 py-[18px] text-[16px] leading-[1.45] text-tx placeholder:text-mu focus:border-p focus:outline-none",
    note: "text-mu",
    legend: "text-tx",
    chip: chips.paper,
  },
} as const;

/** Shared fields: text with counter, the SS-2 warning and the language choice (SS-1). */
function BodyFields({
  name,
  label,
  max,
  placeholder,
  tone,
}: {
  name: string;
  label: string;
  max: number;
  placeholder?: string;
  tone: Tone;
}) {
  const t = useTranslations("space");
  const locale = useLocale();
  const [length, setLength] = useState(0);
  const s = TONE[tone];

  return (
    <>
      <label htmlFor={`${name}-body`} className="sr-only">
        {label}
      </label>
      <textarea
        id={`${name}-body`}
        name="body"
        required
        rows={tone === "night" ? 4 : 3}
        maxLength={max}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(e) => setLength(e.target.value.length)}
        aria-describedby={`${name}-warning ${name}-count`}
        className={s.field}
      />
      {tone === "night" && (
        // The three threads under the words: other voices and yours (gold). They swell like speech.
        <div
          aria-hidden="true"
          className="grid h-[60px] items-center overflow-hidden [&>*]:col-start-1 [&>*]:row-start-1"
        >
          <WaveLine color="var(--violet)" amp={26} width={2} period={260} className="animate-voice-soft" />
          <WaveLine color="var(--soft)" amp={17} width={2} className="animate-voice-lilac" />
          <WaveLine amp={22} width={5} period={156} className="animate-voice-gold" />
        </div>
      )}
      <div
        className={`flex items-start justify-between gap-4 text-[12px] leading-[1.45] ${s.note} ${tone === "night" ? "px-6" : ""}`}
      >
        <p id={`${name}-warning`} className="max-w-[270px]">
          {t("warning")}
        </p>
        <span id={`${name}-count`} className="shrink-0 tabular-nums">
          {t("chars", { count: length, max })}
        </span>
      </div>
      <fieldset className={`flex flex-wrap items-center gap-2 ${tone === "night" ? "px-6" : ""}`}>
        <legend className={`mb-2 text-[15px] font-semibold ${s.legend}`}>{t("langLabel")}</legend>
        {locales.map((l) => (
          <label key={l} className={s.chip}>
            <input type="radio" name="lang" value={l} defaultChecked={l === locale} className="sr-only" />
            {t(`langs.${l}`)}
          </label>
        ))}
      </fieldset>
    </>
  );
}

/** SS-1, SS-2: the night "Share something anonymously…" bar, and the New post screen it opens. */
export function Composer({ trusted }: { trusted: boolean }) {
  const t = useTranslations("space");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [state, action, pending] = useActionState<SpaceState, FormData>(
    async (prev, formData) => {
      const result = await createPost(prev, formData);
      if (result.status === "ok") {
        setOpen(false);
        setFormKey((k) => k + 1);
        if (result.urgent) openEmergencySheet();
      }
      return result;
    },
    { status: "idle" },
  );
  const message = resultMessage(state);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-16 w-full items-center gap-3.5 rounded-full bg-night px-5 text-left text-[16px] text-white transition-[scale] active:scale-[.98]"
      >
        <Icon name="space" size={24} className="shrink-0 text-gold" />
        <span className="truncate wide:text-[15px] wide:leading-[1.35] wide:whitespace-normal">{t("compose")}</span>
      </button>
      <FormMessage tone="ok">{message && t(message)}</FormMessage>

      <Sheet open={open} onClose={() => setOpen(false)} title={t("composeTitle")} closeLabel={tc("close")} tone="night">
        <form key={formKey} action={action} className="flex flex-col gap-4 pt-6 pb-8">
          <BodyFields name="post" label={t("bodyLabel")} max={POST_MAX} placeholder={t("compose")} tone="night" />
          <fieldset className="flex flex-wrap gap-2 px-6">
            <legend className="mb-2 text-[15px] font-semibold text-white">{t("tagLabel")}</legend>
            {tags.map((tag, i) => (
              <label key={tag} className={chips.night}>
                <input type="radio" name="tag" value={tag} required defaultChecked={i === 0} className="sr-only" />
                {t(`tags.${tag}`)}
              </label>
            ))}
          </fieldset>
          <div className="flex flex-col gap-3 px-6">
            {!trusted && <p className="text-[12px] leading-[1.45] text-on-deep-mu">{t("reviewNote")}</p>}
            <div className="[&_p]:text-white">
              <FormMessage tone="error">{state.status === "error" && t(`errors.${state.error}`)}</FormMessage>
            </div>
            <div {...enter({ delay: 0.4, y: 50 }, "flex flex-col")}>
              <button type="submit" disabled={pending} className={buttonStyles.white}>
                {pending ? t("submitting") : t("submit")}
              </button>
            </div>
          </div>
        </form>
      </Sheet>
    </>
  );
}

/** SS-3: reply form under a thread, on the mist wave. */
export function ReplyForm({ parentId, trusted }: { parentId: string; trusted: boolean }) {
  const t = useTranslations("space");
  const [formKey, setFormKey] = useState(0);
  const [state, action, pending] = useActionState<SpaceState, FormData>(
    async (prev, formData) => {
      const result = await createReply(prev, formData);
      if (result.status === "ok") {
        setFormKey((k) => k + 1);
        if (result.urgent) openEmergencySheet();
      }
      return result;
    },
    { status: "idle" },
  );
  const message = resultMessage(state);

  return (
    <div className="flex flex-col gap-3">
      <form key={formKey} action={action} className="flex flex-col gap-3">
        <input type="hidden" name="parentId" value={parentId} />
        <BodyFields
          name="reply"
          label={t("replyLabel")}
          max={REPLY_MAX}
          placeholder={t("replyPlaceholder")}
          tone="mist"
        />
        {!trusted && <p className="text-[12px] text-mu">{t("reviewNote")}</p>}
        <FormMessage tone="error">{state.status === "error" && t(`errors.${state.error}`)}</FormMessage>
        <button type="submit" disabled={pending} className={`${buttonStyles.primary} mt-1`}>
          {pending ? t("submitting") : t("replySubmit")}
        </button>
      </form>
      <FormMessage tone="ok">{message && t(message)}</FormMessage>
    </div>
  );
}
