import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Noto_Sans_Myanmar, Playfair_Display } from "next/font/google";
import { cookies } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { MainNav } from "@/components/MainNav";
import { THEME_COOKIE, toTheme } from "@/i18n/config";
import "./globals.css";

// Self-hosted by next/font: the browser never contacts Google at runtime.
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});
// Not preloaded: the file is only fetched when Burmese glyphs appear (NFR-4).
const notoMyanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "600"],
  variable: "--font-noto-myanmar",
  display: "swap",
  preload: false,
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500"],
  style: ["italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HerVoice",
  description: "Safety, support and equality: anonymous peer support and verified services in Vietnam.",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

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
  const [locale, t, cookieStore] = await Promise.all([getLocale(), getTranslations("nav"), cookies()]);
  const theme = toTheme(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <html
      lang={locale}
      data-theme={theme}
      className={`${beVietnam.variable} ${notoMyanmar.variable} ${playfair.variable}`}
    >
      <body className="min-h-dvh font-sans">
        <NextIntlClientProvider>
          <div className="pb-20 min-[900px]:pb-0 min-[900px]:pl-[220px]">{children}</div>
          <MainNav
            label={t("label")}
            labels={{ home: t("home"), space: t("space"), hub: t("hub"), learn: t("learn"), me: t("me") }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
