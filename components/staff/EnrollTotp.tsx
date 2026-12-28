"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { confirmEnroll, startEnroll, type EnrollState } from "@/app/actions/staff";
import { FormMessage, buttonStyles } from "@/components/ui";
import { StaffForm } from "./StaffForm";

/** First-time 2FA set-up: show the QR code from Supabase, then confirm one code. */
export function EnrollTotp() {
  const t = useTranslations("staff");
  const [state, setState] = useState<EnrollState>({ status: "idle" });
  const [pending, startTransition] = useTransition();

  if (state.status !== "enrolling") {
    return (
      <div className="flex flex-col gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(async () => setState(await startEnroll()))}
          className={buttonStyles.primary}
        >
          {t("verify.start")}
        </button>
        <FormMessage tone="error">{state.status === "error" && t(`errors.${state.error}`)}</FormMessage>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Supabase returns the QR code as an SVG data URL; no third-party service is involved. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={state.qr} alt={t("verify.qrAlt")} width={200} height={200} className="rounded-btn bg-white p-2" />
      <p className="text-[13px] text-mu">
        {t("verify.secret")} <code className="font-mono text-[14px] break-all text-tx select-all">{state.secret}</code>
      </p>
      <StaffForm action={confirmEnroll} className="flex flex-col gap-3">
        <input type="hidden" name="factorId" value={state.factorId} />
        <label htmlFor="code" className="text-[14px] font-semibold">
          {t("verify.code")}
        </label>
        <input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,7}"
          maxLength={7}
          required
          className="h-12 rounded-btn border border-bd-strong bg-bg px-4 text-[20px] tracking-[0.3em]"
        />
        <button type="submit" className={buttonStyles.primary}>
          {t("verify.submit")}
        </button>
      </StaffForm>
    </div>
  );
}
