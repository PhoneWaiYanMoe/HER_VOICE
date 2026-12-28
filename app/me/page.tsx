import Link from "next/link";
import { cookies } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { signOut } from "@/app/actions/identity";
import { setLocale, setTheme } from "@/app/actions/preferences";
import { MascotAvatar } from "@/components/Mascot";
import { SectionPage } from "@/components/SectionPage";
import { SegmentedForm } from "@/components/SegmentedForm";
import { buttonStyles } from "@/components/ui";
import { THEME_COOKIE, locales, toTheme } from "@/i18n/config";
import { getMember } from "@/lib/session";

const SHORT: Record<string, string> = { en: "EN", vi: "VI", my: "MY" };

export default async function MePage() {
  const [t, tc, ti, th, locale, cookieStore, member] = await Promise.all([
    getTranslations("me"),
    getTranslations("common"),
    getTranslations("identity"),
    getTranslations("home"),
    getLocale(),
    cookies(),
    getMember(),
  ]);
  const theme = toTheme(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <SectionPage title={t("title")} sub={t("sub")}>
      <section aria-labelledby="identity" className="mb-6">
        <h2 id="identity" className="mb-2 text-[15px] font-semibold">
          {t("identity")}
        </h2>
        {member ? (
          <div className="rounded-panel bg-sf p-[18px]">
            <div className="flex items-center gap-3">
              <MascotAvatar who={member.avatar} size={48} />
              <span className="text-[18px] font-semibold">{member.alias}</span>
            </div>
            <p className="mt-3 text-[13px] text-mu">{ti("signOutHint")}</p>
            <form action={signOut} className="mt-3">
              <button type="submit" className={buttonStyles.outline}>
                {ti("signOut")}
              </button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-3 rounded-panel bg-sf p-[18px]">
            <p className="text-[14px] text-tx-2">{t("noIdentity")}</p>
            <Link href="/start" className={buttonStyles.primary}>
              {th("continue")}
            </Link>
            <Link href="/restore" className={buttonStyles.outline}>
              {th("haveRecovery")}
            </Link>
          </div>
        )}
      </section>
      <section aria-labelledby="pref">
        <h2 id="pref" className="mb-2 text-[15px] font-semibold">
          {t("preferences")}
        </h2>
        <div className="rounded-panel bg-sf">
          <div className="flex min-h-[68px] items-center justify-between gap-3 border-b border-bd px-[18px] py-3">
            <span className="text-sm font-semibold">{tc("language")}</span>
            <SegmentedForm
              action={setLocale}
              name="locale"
              label={tc("language")}
              current={locale}
              options={locales.map((l) => ({ value: l, label: SHORT[l], lang: l }))}
            />
          </div>
          <div className="flex min-h-[68px] items-center justify-between gap-3 px-[18px] py-3">
            <span className="text-sm font-semibold">{t("theme")}</span>
            <SegmentedForm
              action={setTheme}
              name="theme"
              label={t("theme")}
              current={theme}
              options={[
                { value: "auto", label: t("themeAuto") },
                { value: "light", label: t("themeLight") },
                { value: "dark", label: t("themeDark") },
              ]}
            />
          </div>
        </div>
      </section>
    </SectionPage>
  );
}
