import type { Locale } from "@/i18n/config";

/** Support Hub categories (HUB-1, HUB-3). Labels are in messages/*.json under "categories". */
export const orgCategories = ["hotline", "counselling", "legal", "shelter", "lgbtq", "health", "migrants"] as const;
export type OrgCategory = (typeof orgCategories)[number];

export type Trilingual = Partial<Record<Locale, string>>;

/** LRN-3: the built-in guide. Its text is in messages/*.json, so it never depends on admins. */
export const CLEAR_TRACES_SLUG = "clear-your-traces";

/**
 * HUB-5 / LRN-1 fallback: staff text in the reader's language, or English
 * with a flag so the page can say "Not yet translated".
 */
export function localized(value: unknown, locale: Locale): { text: string; lang: Locale; fallback: boolean } {
  const v = (value && typeof value === "object" ? value : {}) as Trilingual;
  if (v[locale]) return { text: v[locale]!, lang: locale, fallback: false };
  return { text: v.en ?? "", lang: "en", fallback: locale !== "en" };
}

/** Lower case, no Vietnamese tone marks, đ → d: "Hà Nội" matches "ha noi". */
export function foldForSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Search words for the database: folded like the search_text columns
 * (public.fold), only letters, combining marks (Burmese vowel signs), digits
 * and "+", at most 6 words. Nothing that could change the meaning of a
 * PostgREST filter gets through.
 */
export function searchWords(query: string): string[] {
  return foldForSearch(query)
    .split(" ")
    .map((w) => w.replace(/[^\p{L}\p{M}\p{N}+]/gu, ""))
    .filter(Boolean)
    .slice(0, 6);
}

/** HUB-3: every word of the query must appear somewhere in the entry's text. */
export function matchesSearch(query: string, haystack: string[]): boolean {
  const words = foldForSearch(query).split(" ").filter(Boolean);
  if (!words.length) return true;
  const text = foldForSearch(haystack.join(" "));
  return words.every((word) => text.includes(word));
}

export type ArticleBlock =
  { type: "heading"; text: string } | { type: "paragraph"; text: string } | { type: "list"; items: string[] };

/**
 * Article bodies are plain text, never HTML: blank lines separate blocks,
 * "## " starts a heading and "- " lines form a list. React escapes the text.
 */
export function parseArticleBody(body: string): ArticleBlock[] {
  return body
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk): ArticleBlock => {
      const lines = chunk.split("\n").map((line) => line.trim());
      if (lines.length === 1 && lines[0].startsWith("## ")) return { type: "heading", text: lines[0].slice(3).trim() };
      if (lines.every((line) => line.startsWith("- "))) {
        return { type: "list", items: lines.map((line) => line.slice(2).trim()) };
      }
      return { type: "paragraph", text: lines.join(" ") };
    });
}
