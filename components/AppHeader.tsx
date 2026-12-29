import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { getDeviceSettings } from "@/lib/device";
import { emergencyNumbersFor } from "@/lib/emergency";
import type { Locale } from "@/i18n/config";
import { EmergencyButton } from "./EmergencyButton";
import { LanguageMenu } from "./LanguageMenu";
import { QuickExitButton } from "./QuickExitButton";

/**
 * Brand (or the screen's title), optional language menu, Exit, Emergency.
 * As in the 2026-12-28 design: tab screens (SafeSpace, Find help, Learn, Me)
 * put their title here; Home and onboarding show the brand. The language
 * menu is only on Welcome; other screens change it in Me. `deep` is the
 * violet Welcome header.
 */
export async function AppHeader({
  showLanguage = false,
  title,
  deep = false,
}: {
  showLanguage?: boolean;
  title?: string;
  deep?: boolean;
}) {
  const [t, te, locale, device] = await Promise.all([
    getTranslations("common"),
    getTranslations("emergency"),
    getLocale(),
    getDeviceSettings(),
  ]);

  return (
    <header
      className={`sticky top-0 z-20 flex h-[72px] items-center gap-2 px-5 ${deep ? "bg-deep text-on-deep" : "bg-bg"}`}
    >
      {title ? (
        <h1 className="mr-auto min-w-0 truncate text-[26px] leading-tight font-bold tracking-[-0.03em]">{title}</h1>
      ) : (
        <Link
          href="/"
          className={`mr-auto font-brand text-[26px] italic no-underline ${deep ? "text-on-deep" : "text-pd"}`}
        >
          {t("brand")}
        </Link>
      )}
      {showLanguage && <LanguageMenu current={locale as Locale} label={t("language")} onDeep={deep} />}
      <QuickExitButton label={t("exit")} ariaLabel={t("exitLabel")} onDeep={deep} />
      <EmergencyButton
        onDeep={deep}
        numbers={emergencyNumbersFor(device.country)}
        labels={{
          button: t("emergency"),
          title: te("title"),
          lead: te("lead"),
          note: device.country === "VN" ? te("note") : te("noteOther"),
          close: t("close"),
          lines: { police: te("police"), ambulance: te("ambulance"), child: te("child"), social: te("social") },
        }}
      />
    </header>
  );
}
