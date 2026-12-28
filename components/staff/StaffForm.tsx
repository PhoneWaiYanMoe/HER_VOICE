"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { StaffState } from "@/app/actions/staff";
import { FormMessage } from "@/components/ui";

/**
 * A form bound to a staff server action, with its error or success message.
 * Works without JavaScript too (the action still runs; messages need JS).
 */
export function StaffForm({
  action,
  children,
  className,
  success,
  secretLabel,
}: {
  action: (prev: StaffState, formData: FormData) => Promise<StaffState>;
  children: React.ReactNode;
  className?: string;
  success?: string;
  secretLabel?: string;
}) {
  const t = useTranslations("staff.errors");
  const [state, formAction, pending] = useActionState(action, { status: "idle" });

  return (
    <form action={formAction} className={className} aria-busy={pending || undefined}>
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      <FormMessage tone="error">{state.status === "error" && t(state.error)}</FormMessage>
      {state.status === "ok" && state.secret ? (
        <div role="status" className="basis-full rounded-btn border border-bd-strong bg-bg p-3 text-[14px]">
          {secretLabel} <code className="font-mono font-semibold select-all">{state.secret}</code>
        </div>
      ) : (
        <FormMessage tone="ok">{state.status === "ok" && success}</FormMessage>
      )}
    </form>
  );
}
