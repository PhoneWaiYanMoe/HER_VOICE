import { cookies } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { setLocale, setTheme } from "@/app/actions/preferences";
import { SectionPage } from "@/components/SectionPage";
import { SegmentedForm } from "@/components/SegmentedForm";
import { THEME_COOKIE, locales, toTheme } from "@/i18n/config";

const SHORT: Record<string, string> = { en: "EN", vi: "VI", my: "MY" };

export default async function MePage() {
  const [t, tc, locale, cookieStore] = await Promise.all([
    getTranslations("me"),
    getTranslations("common"),
    getLocale(),
    cookies(),
  ]);
  const theme = toTheme(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <SectionPage title={t("title")} sub={t("sub")}>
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
