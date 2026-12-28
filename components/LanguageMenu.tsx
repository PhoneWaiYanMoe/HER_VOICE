import { setLocale } from "@/app/actions/preferences";
import { locales, type Locale } from "@/i18n/config";
import { Icon } from "./Icon";

export const LOCALE_NAMES: Record<Locale, string> = { en: "English", vi: "Tiếng Việt", my: "မြန်မာ" };

/** Globe button with a pop-up list. Works without JavaScript (<details> + form). */
export function LanguageMenu({ current, label }: { current: Locale; label: string }) {
  return (
    // Keyed on the value so the menu closes after a choice re-renders the page.
    <details key={current} className="relative">
      <summary
        aria-label={label}
        className="grid size-11 cursor-pointer list-none place-items-center rounded-btn text-mu [&::-webkit-details-marker]:hidden"
      >
        <Icon name="globe" size={20} />
      </summary>
      <form
        action={setLocale}
        className="absolute right-0 z-30 mt-1 flex w-44 flex-col rounded-btn border border-bd bg-bg p-1 shadow-lg"
      >
        {locales.map((locale) => (
          <button
            key={locale}
            type="submit"
            name="locale"
            value={locale}
            lang={locale}
            aria-current={locale === current ? "true" : undefined}
            className="min-h-11 rounded-[9px] px-3 text-left text-sm aria-[current=true]:bg-tint aria-[current=true]:font-semibold aria-[current=true]:text-pd"
          >
            {LOCALE_NAMES[locale]}
          </button>
        ))}
      </form>
    </details>
  );
}
