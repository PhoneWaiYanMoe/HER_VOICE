"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { createPost, createReply, type SpaceState } from "@/app/actions/space";
import { openEmergencySheet } from "@/components/EmergencyButton";
import { Icon } from "@/components/Icon";
import { Sheet } from "@/components/Sheet";
import { FormMessage, buttonStyles } from "@/components/ui";
import { locales } from "@/i18n/config";
import { POST_MAX, REPLY_MAX, tags } from "@/lib/space";

function resultMessage(state: SpaceState): "postedUrgent" | "postedPending" | "postedPublished" | null {
  if (state.status !== "ok") return null;
  if (state.urgent) return "postedUrgent";
  return state.postStatus === "published" ? "postedPublished" : "postedPending";
}

/** Shared fields: text with counter, the SS-2 warning and the language choice (SS-1). */
function BodyFields({
  name,
  label,
  max,
  placeholder,
}: {
  name: string;
  label: string;
  max: number;
  placeholder?: string;
}) {
  const t = useTranslations("space");
  const locale = useLocale();
  const [length, setLength] = useState(0);

  return (
    <>
      <label htmlFor={`${name}-body`} className="sr-only">
        {label}
      </label>
      <textarea
        id={`${name}-body`}
        name="body"
        required
        rows={name === "post" ? 6 : 3}
        maxLength={max}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(e) => setLength(e.target.value.length)}
        aria-describedby={`${name}-warning ${name}-count`}
        className="w-full resize-y rounded-[20px] border border-transparent bg-sf px-4 py-3 text-[17px] focus:border-p"
      />
      <div className="flex items-start justify-between gap-3 text-[12px] text-mu">
        <p id={`${name}-warning`}>{t("warning")}</p>
        <span id={`${name}-count`} className="shrink-0 tabular-nums">
          {t("chars", { count: length, max })}
        </span>
      </div>
      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="mb-1.5 text-[13px] font-semibold">{t("langLabel")}</legend>
        {locales.map((l) => (
          <label
            key={l}
            className="flex h-11 cursor-pointer items-center rounded-full bg-sf px-4 text-[14px] font-medium text-tx has-checked:bg-tx has-checked:font-semibold has-checked:text-bg has-focus-visible:outline-3 has-focus-visible:outline-p"
          >
            <input type="radio" name="lang" value={l} defaultChecked={l === locale} className="sr-only" />
            {t(`langs.${l}`)}
          </label>
        ))}
      </fieldset>
    </>
  );
}

/** SS-1, SS-2: the "Share something anonymously…" button and its sheet. */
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
      {/* Floating "Share" button above the tab bar (2026-12-28 design). */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("compose")}
        style={{ "--i": 6 } as React.CSSProperties}
        className="fixed right-4 bottom-[calc(88px+env(safe-area-inset-bottom))] z-10 flex h-[58px] animate-pop items-center gap-2 rounded-full transition-[scale] hover:scale-105 active:scale-95 bg-p pr-6 pl-[18px] text-[17px] font-semibold text-on-p shadow-[0_6px_20px_rgba(33,26,43,.28)] min-[900px]:right-8 min-[900px]:bottom-8"
      >
        <Icon name="plus" size={24} strokeWidth={2.2} />
        {t("share")}
      </button>
      <FormMessage tone="ok">{message && t(message)}</FormMessage>

      <Sheet open={open} onClose={() => setOpen(false)} title={t("composeTitle")} closeLabel={tc("close")}>
        <form key={formKey} action={action} className="flex flex-col gap-3">
          <BodyFields name="post" label={t("bodyLabel")} max={POST_MAX} />
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-1.5 text-[13px] font-semibold">{t("tagLabel")}</legend>
            {tags.map((tag, i) => (
              <label
                key={tag}
                className="flex h-11 cursor-pointer items-center rounded-full bg-sf px-4 text-[14px] font-medium text-tx has-checked:bg-tx has-checked:font-semibold has-checked:text-bg has-focus-visible:outline-3 has-focus-visible:outline-p"
              >
                <input type="radio" name="tag" value={tag} required defaultChecked={i === 0} className="sr-only" />
                {t(`tags.${tag}`)}
              </label>
            ))}
          </fieldset>
          {!trusted && <p className="text-[12px] text-mu">{t("reviewNote")}</p>}
          <FormMessage tone="error">{state.status === "error" && t(`errors.${state.error}`)}</FormMessage>
          <button type="submit" disabled={pending} className={buttonStyles.primary}>
            {pending ? t("submitting") : t("submit")}
          </button>
        </form>
      </Sheet>
    </>
  );
}

/** SS-3: reply form under a thread. */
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
        <BodyFields name="reply" label={t("replyLabel")} max={REPLY_MAX} placeholder={t("replyPlaceholder")} />
        {!trusted && <p className="text-[12px] text-mu">{t("reviewNote")}</p>}
        <FormMessage tone="error">{state.status === "error" && t(`errors.${state.error}`)}</FormMessage>
        <button type="submit" disabled={pending} className={buttonStyles.primary}>
          {pending ? t("submitting") : t("replySubmit")}
        </button>
      </form>
      <FormMessage tone="ok">{message && t(message)}</FormMessage>
    </div>
  );
}
