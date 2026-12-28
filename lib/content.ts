import type { Locale } from "@/i18n/config";

/** Support Hub categories (HUB-1, HUB-3). Labels are in messages/*.json under "categories". */
export const orgCategories = ["hotline", "counselling", "legal", "shelter", "lgbtq", "health", "migrants"] as const;
export type OrgCategory = (typeof orgCategories)[number];

export type Trilingual = Partial<Record<Locale, string>>;

/**
 * HUB-5 / LRN-1 fallback: staff text in the reader's language, or English
 * with a flag so the page can say "Not yet translated".
 */
export function localized(value: unknown, locale: Locale): { text: string; lang: Locale; fallback: boolean } {
  const v = (value && typeof value === "object" ? value : {}) as Trilingual;
  if (v[locale]) return { text: v[locale]!, lang: locale, fallback: false };
  return { text: v.en ?? "", lang: "en", fallback: locale !== "en" };
}
