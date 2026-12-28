import { getTranslations } from "next-intl/server";
import { addDangerPhrase, removeDangerPhrase, saveSettings } from "@/app/actions/staff";
import { PageIntro } from "@/components/PageIntro";
import { StaffForm } from "@/components/staff/StaffForm";
import { buttonStyles } from "@/components/ui";
import { locales } from "@/i18n/config";
import { requireStaff } from "@/lib/staff";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const LANG_LABEL = { en: "English", vi: "Tiếng Việt", my: "မြန်မာ" } as const;

/** Thresholds, rate limits and urgent-disclosure phrases (admin + 2FA; every change audited). */
export default async function SettingsPage() {
  await requireStaff({ admin: true });
  const supabase = await createSupabaseServerClient();
  const [t, { data: settings }, { data: phrases }] = await Promise.all([
    getTranslations("staff.settings"),
    supabase.from("settings").select("key, value"),
    supabase.from("danger_phrases").select("id, lang, phrase").order("lang").order("phrase"),
  ]);
  const get = (key: string) => settings?.find((s) => s.key === key)?.value;
  const limits = (get("rate_limits") ?? {}) as Record<string, number>;

  const field = (name: string, label: string, value: unknown, max: number) => (
    <div className="flex items-center justify-between gap-3 border-b border-bd py-2">
      <label htmlFor={name} className="text-[14px]">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type="number"
        min={1}
        max={max}
        required
        defaultValue={Number(value ?? 0)}
        className="h-11 w-24 rounded-btn border border-bd-strong bg-bg px-3 text-right"
      />
    </div>
  );

  return (
    <>
      <PageIntro title={t("title")} sub={t("lead")} />
      <StaffForm action={saveSettings} className="flex max-w-[560px] flex-col" success={t("saved")}>
        <h2 className="mt-2 mb-1 text-[15px] font-semibold">{t("moderation")}</h2>
        {field("report_threshold", t("reportThreshold"), get("report_threshold"), 20)}
        {field("trust_threshold", t("trustThreshold"), get("trust_threshold"), 50)}
        <h2 className="mt-5 mb-1 text-[15px] font-semibold">{t("limits")}</h2>
        {field("posts_per_hour", t("postsPerHour"), limits.posts_per_hour, 100)}
        {field("replies_per_hour", t("repliesPerHour"), limits.replies_per_hour, 500)}
        {field("reports_per_hour", t("reportsPerHour"), limits.reports_per_hour, 500)}
        {field("signups_per_hour", t("signupsPerHour"), limits.signups_per_hour, 5000)}
        <button type="submit" className={`${buttonStyles.primary} mt-4 h-11 self-start text-[14px]`}>
          {t("save")}
        </button>
      </StaffForm>

      <section aria-labelledby="phrases" className="mt-8 max-w-[720px]">
        <h2 id="phrases" className="text-[15px] font-semibold">
          {t("phrases")}
        </h2>
        <p className="mt-1 mb-3 text-[13px] text-mu">{t("phrasesLead")}</p>
        <StaffForm action={addDangerPhrase} className="mb-4 flex flex-wrap items-end gap-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="phrase-lang" className="text-[13px] font-semibold">
              {t("language")}
            </label>
            <select id="phrase-lang" name="lang" className="h-11 rounded-btn border border-bd-strong bg-bg px-3">
              {locales.map((l) => (
                <option key={l} value={l}>
                  {LANG_LABEL[l]}
                </option>
              ))}
            </select>
          </div>
          <div className="flex min-w-[220px] flex-1 flex-col gap-1">
            <label htmlFor="phrase" className="text-[13px] font-semibold">
              {t("phrase")}
            </label>
            <input
              id="phrase"
              name="phrase"
              required
              minLength={3}
              maxLength={80}
              className="h-11 rounded-btn border border-bd-strong bg-bg px-3"
            />
          </div>
          <button type="submit" className={buttonStyles.outline}>
            {t("addPhrase")}
          </button>
        </StaffForm>
        {locales.map((l) => (
          <div key={l} className="mb-3">
            <h3 className="mb-1 text-[13px] font-semibold text-mu">{LANG_LABEL[l]}</h3>
            <ul className="flex flex-wrap gap-2">
              {(phrases ?? [])
                .filter((p) => p.lang === l)
                .map((p) => (
                  <li key={p.id}>
                    <StaffForm action={removeDangerPhrase} className="flex items-center gap-1 rounded-chip bg-sf pl-3">
                      <input type="hidden" name="id" value={p.id} />
                      <span lang={l} className="text-[13px]">
                        {p.phrase}
                      </span>
                      <button
                        type="submit"
                        aria-label={`${t("removePhrase")}: ${p.phrase}`}
                        className="grid size-9 place-items-center text-mu"
                      >
                        ×
                      </button>
                    </StaffForm>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
