export const locales = ["en", "vi", "my"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Cookie names. Preferences live in cookies, never in localStorage (SAFE-3). */
export const LOCALE_COOKIE = "hv_locale";
export const THEME_COOKIE = "hv_theme";

/** Device-safety settings (ME-2, SAFE-2, SAFE-4, SAFE-5), also httpOnly cookies. */
export const COUNTRY_COOKIE = "hv_country";
export const DISGUISE_COOKIE = "hv_disguise";
export const AUTOLOCK_COOKIE = "hv_autolock";
export const APP_ICON_COOKIE = "hv_app_icon";

export const themes = ["auto", "light", "dark"] as const;
export type Theme = (typeof themes)[number];

export function toLocale(value: string | undefined | null): Locale {
  return (locales as readonly string[]).includes(value ?? "") ? (value as Locale) : defaultLocale;
}

export function toTheme(value: string | undefined | null): Theme {
  return (themes as readonly string[]).includes(value ?? "") ? (value as Theme) : "auto";
}

/** Picks the best supported locale from an Accept-Language header. */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale {
  if (!header) return defaultLocale;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { base: tag.toLowerCase().split("-")[0], q: q ? Number(q.split("=")[1]) : 1 };
    })
    .filter((entry) => entry.base && !Number.isNaN(entry.q))
    .sort((a, b) => b.q - a.q);
  for (const { base } of ranked) {
    if ((locales as readonly string[]).includes(base)) return base as Locale;
  }
  return defaultLocale;
}
