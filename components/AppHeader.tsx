import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { getDeviceSettings } from "@/lib/device";
import { emergencyNumbersFor } from "@/lib/emergency";
import type { Locale } from "@/i18n/config";
import { EmergencyButton } from "./EmergencyButton";
import { LanguageMenu } from "./LanguageMenu";
import { QuickExitButton } from "./QuickExitButton";

/**
 * Brand, optional language menu, Exit, Emergency. As approved in the design,
 * the language menu is shown on Home; other screens change it in Me.
 */
export async function AppHeader({ showLanguage = false }: { showLanguage?: boolean }) {
  const [t, te, locale, device] = await Promise.all([
    getTranslations("common"),
    getTranslations("emergency"),
    getLocale(),
    getDeviceSettings(),
  ]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-bd bg-bg px-5">
      <Link href="/" className="mr-auto font-brand text-2xl italic text-pd no-underline">
        {t("brand")}
      </Link>
      {showLanguage && <LanguageMenu current={locale as Locale} label={t("language")} />}
      <QuickExitButton label={t("exit")} ariaLabel={t("exitLabel")} />
      <EmergencyButton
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
