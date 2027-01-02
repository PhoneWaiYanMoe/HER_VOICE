import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { verifyTotp } from "@/app/actions/staff";
import { EnrollTotp } from "@/components/staff/EnrollTotp";
import { StaffForm } from "@/components/staff/StaffForm";
import { buttonStyles } from "@/components/ui";
import { requireStaff } from "@/lib/staff";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** ID-5: admins verify a TOTP code (or set one up the first time) to reach aal2. */
export default async function VerifyPage() {
  const staff = await requireStaff();
  if (staff.aal === "aal2") redirect("/staff");

  const supabase = await createSupabaseServerClient();
  const [{ data: factors }, t] = await Promise.all([supabase.auth.mfa.listFactors(), getTranslations("staff.verify")]);
  const hasFactor = (factors?.totp ?? []).some((f) => f.status === "verified");

  return (
    <main className="mx-auto flex max-w-[480px] flex-col gap-6 px-5 pt-16 pb-10">
      <div>
        <span className="font-brand text-2xl font-bold text-pd">HerVoice</span>
        <h1 className="mt-4 text-[28px] leading-tight font-semibold tracking-[-0.025em]">
          {hasFactor ? t("title") : t("enrollTitle")}
        </h1>
        <p className="mt-1 text-mu">{hasFactor ? t("lead") : t("enrollLead")}</p>
      </div>
      {hasFactor ? (
        <StaffForm action={verifyTotp} className="flex flex-col gap-3">
          <label htmlFor="code" className="text-[14px] font-semibold">
            {t("code")}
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
          <button type="submit" className={`${buttonStyles.primary} mt-2`}>
            {t("submit")}
          </button>
        </StaffForm>
      ) : (
        <EnrollTotp />
      )}
      <Link href="/staff" className="text-[14px] font-semibold text-pd">
        {t("skip")}
      </Link>
    </main>
  );
}
