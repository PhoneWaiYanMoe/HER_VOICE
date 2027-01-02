import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Bricolage_Grotesque, Padauk } from "next/font/google";
import { cookies } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { AutoLock } from "@/components/AutoLock";
import { BackToTop } from "@/components/BackToTop";
import { AppFrame, MainNav } from "@/components/MainNav";
import { MotionStage } from "@/components/MotionStage";
import { ServiceWorker } from "@/components/ServiceWorker";
import { THEME_COOKIE, toTheme } from "@/i18n/config";
import { getDeviceSettings } from "@/lib/device";
import "./globals.css";

// Self-hosted by next/font: the browser never contacts Google at runtime.
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});
// Burmese (Figma: Padauk). Not preloaded: the file is only fetched when Burmese glyphs appear (NFR-4).
const padauk = Padauk({
  subsets: ["myanmar"],
  weight: ["400", "700"],
  variable: "--font-padauk",
  display: "swap",
  preload: false,
});
// Headings and the wordmark. One variable file covers every weight.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext", "vietnamese"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

/**
 * SAFE-2: with the disguise on, every tab says "Notes" with a plain icon.
 * SAFE-5: the installed app is neutral ("Notes") unless the person picks branded.
 * Both come from httpOnly cookies, read on the server.
 */
export async function generateMetadata(): Promise<Metadata> {
  const [device, t] = await Promise.all([getDeviceSettings(), getTranslations("disguise")]);
  const neutralApp = device.appIcon === "neutral";
  return {
    title: device.disguise ? t("tabTitle") : "HerVoice",
    description: device.disguise
      ? undefined
      : "Safety, support and equality: anonymous peer support and verified services in Vietnam.",
    referrer: "no-referrer",
    robots: { index: false, follow: false },
    icons: {
      icon: device.disguise ? "/icons/notes.svg" : "/icons/hervoice.svg",
      apple: neutralApp ? "/icons/notes-180.png" : "/icons/hervoice-180.png",
    },
    manifest: neutralApp ? "/icons/neutral.webmanifest" : "/icons/branded.webmanifest",
    appleWebApp: { capable: true, title: neutralApp ? "Notes" : "HerVoice", statusBarStyle: "default" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#15111b" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, t, tc, tl, cookieStore, device] = await Promise.all([
    getLocale(),
    getTranslations("nav"),
    getTranslations("common"),
    getTranslations("lock"),
    cookies(),
    getDeviceSettings(),
  ]);
  const theme = toTheme(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <html lang={locale} data-theme={theme} className={`${beVietnam.variable} ${padauk.variable} ${bricolage.variable}`}>
      <body className="min-h-dvh font-sans">
        <NextIntlClientProvider>
          <AppFrame>{children}</AppFrame>
          <AutoLock
            minutes={device.autoLockMinutes}
            labels={{ title: tl("title"), empty: tl("empty"), continue: tl("continue") }}
          />
          <ServiceWorker />
          <MotionStage />
          <BackToTop label={t("backToTop")} />
          <MainNav
            brand={tc("brand")}
            label={t("label")}
            labels={{ home: t("home"), space: t("space"), hub: t("hub"), learn: t("learn"), me: t("me") }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
