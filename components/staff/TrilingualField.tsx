import { getTranslations } from "next-intl/server";
import { locales } from "@/i18n/config";
import type { Trilingual } from "@/lib/content";

const LANG_LABEL = { en: "English", vi: "Tiếng Việt", my: "မြန်မာ" } as const;

/**
 * One field in English, Vietnamese and Burmese (HUB-5, LRN-1). English is
 * required; a missing translation falls back to English on the public page.
 */
export async function TrilingualField({
  name,
  label,
  value,
  multiline = false,
  rows = 4,
  max,
}: {
  name: string;
  label: string;
  value: Trilingual;
  multiline?: boolean;
  rows?: number;
  max: number;
}) {
  const t = await getTranslations("staff.content");
  const missing = locales.filter((l) => !value[l]);

  return (
    <fieldset className="flex flex-col gap-2 rounded-btn border border-bd p-4">
      <legend className="px-1 text-[14px] font-semibold">
        {label}
        {missing.length > 0 && missing.length < 3 && (
          <span className="ml-2 font-normal text-mu">
            {t("missing", { langs: missing.map((l) => LANG_LABEL[l]).join(", ") })}
          </span>
        )}
      </legend>
      {locales.map((l) => {
        const id = `${name}_${l}`;
        const common = {
          id,
          name: id,
          lang: l,
          defaultValue: value[l] ?? "",
          maxLength: max,
          required: l === "en",
          className: "w-full rounded-btn border border-bd-strong bg-bg px-3 py-2",
        };
        return (
          <div key={l} className="flex flex-col gap-1">
            <label htmlFor={id} className="text-[12px] text-mu">
              {LANG_LABEL[l]} {l === "en" && `(${t("required")})`}
            </label>
            {multiline ? (
              <textarea rows={rows} {...common} />
            ) : (
              <input {...common} className={`${common.className} h-11`} />
            )}
          </div>
        );
      })}
    </fieldset>
  );
}
