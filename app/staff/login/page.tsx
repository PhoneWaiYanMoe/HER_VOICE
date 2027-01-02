import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { staffSignIn } from "@/app/actions/staff";
import { StaffForm } from "@/components/staff/StaffForm";
import { buttonStyles } from "@/components/ui";
import { getStaff } from "@/lib/staff";

const input = "h-12 rounded-btn border border-bd-strong bg-bg px-4";

/** ID-5: staff sign in with email and password. Admins then pass 2FA on /staff/verify. */
export default async function StaffLoginPage() {
  if (await getStaff()) redirect("/staff");
  const t = await getTranslations("staff.login");

  return (
    <main className="mx-auto flex max-w-[420px] flex-col gap-6 px-5 pt-16 pb-10">
      <div>
        <span className="font-brand text-2xl font-bold text-pd">HerVoice</span>
        <h1 className="mt-4 text-[28px] leading-tight font-semibold tracking-[-0.025em]">{t("title")}</h1>
        <p className="mt-1 text-mu">{t("lead")}</p>
      </div>
      <StaffForm action={staffSignIn} className="flex flex-col gap-3">
        <label htmlFor="email" className="text-[14px] font-semibold">
          {t("email")}
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className={input} />
        <label htmlFor="password" className="text-[14px] font-semibold">
          {t("password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={input}
        />
        <button type="submit" className={`${buttonStyles.primary} mt-2`}>
          {t("submit")}
        </button>
      </StaffForm>
      <Link href="/" className="text-[14px] font-semibold text-pd">
        {t("memberLink")}
      </Link>
    </main>
  );
}
