import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { getDeviceSettings } from "@/lib/device";
import { emergencyNumbersFor } from "@/lib/emergency";
import type { Locale } from "@/i18n/config";
import { EmergencyButton } from "./EmergencyButton";
import { LanguageMenu } from "./LanguageMenu";
import { QuickExitButton } from "./QuickExitButton";

/**
 * The "Safety bar" on every member screen (Figma, 2026-12-29): Exit on the
 * left, the wordmark in the middle, Emergency on the right. It takes the
 * page's background (bg-inherit), so the page decides the colour; `dark`
 * is for the night and deep violet pages. Home adds the language menu.
 */
export async function AppHeader({ dark = false, showLanguage = false }: { dark?: boolean; showLanguage?: boolean }) {
  const [t, te, locale, device] = await Promise.all([
    getTranslations("common"),
    getTranslations("emergency"),
    getLocale(),
    getDeviceSettings(),
  ]);

  return (
    <header className="sticky top-0 z-20 bg-inherit">
      <div className="mx-auto grid h-[76px] max-w-[760px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 wide:max-w-[1200px] wide:px-10">
        <div className="flex items-center gap-1.5">
          <QuickExitButton label={t("exit")} ariaLabel={t("exitLabel")} dark={dark} />
          {showLanguage && <LanguageMenu current={locale as Locale} label={t("language")} dark={dark} />}
        </div>
        <Link
          href="/"
          // From 900px the wordmark is at the top of the sidebar instead (MainNav).
          className={`font-brand text-[22px] font-bold tracking-[-0.025em] no-underline min-[900px]:invisible ${dark ? "text-white" : "text-pd"}`}
        >
          {t("brand")}
        </Link>
        <div className="flex justify-end">
          <EmergencyButton
            dark={dark}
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
        </div>
      </div>
    </header>
  );
}
