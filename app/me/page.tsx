import Link from "next/link";
import { cookies } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { signOut } from "@/app/actions/identity";
import { setAppIcon, setAutoLock, setDisguise, setLocale, setTheme } from "@/app/actions/preferences";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { InfoFooter } from "@/components/InfoFooter";
import { MascotAvatar } from "@/components/Mascot";
import { PageIntro } from "@/components/PageIntro";
import { SegmentedForm } from "@/components/SegmentedForm";
import { CountryMenu } from "@/components/me/CountryMenu";
import { DeleteAccount } from "@/components/me/DeleteAccount";
import { QuickExitControls } from "@/components/me/QuickExitControls";
import { SwitchForm } from "@/components/me/SwitchForm";
import { buttonStyles } from "@/components/ui";
import { THEME_COOKIE, locales, toTheme, type Locale } from "@/i18n/config";
import { CLEAR_TRACES_SLUG, localized } from "@/lib/content";
import { getDeviceSettings } from "@/lib/device";
import { countries } from "@/lib/emergency";
import { getMeSummary } from "@/lib/library";
import { getMember } from "@/lib/session";

const SHORT: Record<string, string> = { en: "EN", vi: "VI", my: "MY" };
const row = "flex min-h-[68px] items-center justify-between gap-3 px-[18px] py-3";

/** ME-1…3 and the device-safety settings (SAFE-1, 2, 4, 5, 6). */
export default async function MePage() {
  const [t, tc, ti, th, tcountry, locale, cookieStore, member, device] = await Promise.all([
    getTranslations("me"),
    getTranslations("common"),
    getTranslations("identity"),
    getTranslations("home"),
    getTranslations("countries"),
    getLocale() as Promise<Locale>,
    cookies(),
    getMember(),
    getDeviceSettings(),
  ]);
  const theme = toTheme(cookieStore.get(THEME_COOKIE)?.value);
  const summary = member ? await getMeSummary(member.id) : null;
  const status = !member
    ? ""
    : member.suspended
      ? t("statusSuspended")
      : member.trust === "trusted"
        ? t("statusTrusted")
        : t("statusNew");

  return (
    <>
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto flex max-w-[760px] flex-col gap-7 px-5 pt-6 pb-8">
        {member && summary ? (
          <div className="flex items-center gap-4">
            <MascotAvatar who={member.avatar} size={64} />
            <div>
              <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.025em]">{member.alias}</h1>
              <div className="text-[13px] text-mu">{status}</div>
              <div className="mt-0.5 flex gap-3.5 text-[13px] text-mu">
                <span>
                  <b className="font-semibold text-tx">{summary.posts}</b> {t("statPosts")}
                </span>
                <span>
                  <b className="font-semibold text-tx">{summary.saved.articles.length}</b> {t("statSaved")}
                </span>
                <span>
                  <b className="font-semibold text-tx">{summary.saved.orgs.length}</b> {t("statContacts")}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <PageIntro title={t("title")} sub={t("sub")} />
            <div className="flex flex-col gap-3 rounded-panel bg-sf p-[18px]">
              <p className="text-[14px] text-tx-2">{t("noIdentity")}</p>
              <Link href="/start" className={buttonStyles.primary}>
                {th("continue")}
              </Link>
              <Link href="/restore" className={buttonStyles.outline}>
                {th("haveRecovery")}
              </Link>
            </div>
          </div>
        )}

        {summary && (
          <section aria-labelledby="saved">
            <h2 id="saved" className="mb-2 text-[15px] font-semibold">
              {t("savedTitle")}
            </h2>
            {summary.saved.orgs.length + summary.saved.articles.length === 0 ? (
              <p className="text-[13px] text-mu">{t("savedEmpty")}</p>
            ) : (
              <div className="flex flex-col gap-3 rounded-panel bg-sf p-[18px]">
                {summary.saved.orgs.length > 0 && (
                  <div>
                    <h3 className="text-[12px] font-semibold text-mu">{t("savedServices")}</h3>
                    <ul>
                      {summary.saved.orgs.map((org) => (
                        <li key={org.id}>
                          <Link
                            href={`/hub?q=${encodeURIComponent(org.name)}`}
                            className="flex min-h-11 items-center text-[14px] font-semibold text-pd"
                          >
                            {org.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {summary.saved.articles.length > 0 && (
                  <div>
                    <h3 className="text-[12px] font-semibold text-mu">{t("savedGuides")}</h3>
                    <ul>
                      {summary.saved.articles.map((article) => {
                        const title = localized(article.title, locale);
                        return (
                          <li key={article.id}>
                            <Link
                              href={`/learn/${article.slug}`}
                              lang={title.lang}
                              className="flex min-h-11 items-center text-[14px] font-semibold text-pd"
                            >
                              {title.text}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        <section aria-labelledby="safety">
          <h2 id="safety" className="mb-2 text-[15px] font-semibold">
            {t("safety")}
          </h2>
          <div className="rounded-panel bg-sf">
            <div className={`${row} border-b border-bd`}>
              <span>
                <b className="block text-sm font-semibold">{t("quickExit")}</b>
                <span className="block text-[12px] text-mu">{t("quickExitDesc")}</span>
              </span>
              <QuickExitControls tryLabel={t("tryIt")} shakeLabel={t("shakeEnable")} shakeOnLabel={t("shakeOn")} />
            </div>
            <SwitchForm
              id="disguise"
              action={setDisguise}
              checked={device.disguise}
              title={t("disguise")}
              description={t("disguiseDesc")}
            />
            <SwitchForm
              id="autolock"
              action={setAutoLock}
              checked={device.autoLockMinutes > 0}
              title={t("autolock")}
              description={t("autolockDesc")}
            />
            <div className={row}>
              <span>
                <b className="block text-sm font-semibold">{t("appIcon")}</b>
                <span className="block text-[12px] text-mu">{t("appIconDesc")}</span>
              </span>
              <SegmentedForm
                action={setAppIcon}
                name="appIcon"
                label={t("appIcon")}
                current={device.appIcon}
                options={[
                  { value: "neutral", label: t("appIconNeutral") },
                  { value: "branded", label: t("appIconBranded") },
                ]}
              />
            </div>
          </div>
          <p className="mt-2.5 text-[13px] text-mu">
            {t("safetyNote")}{" "}
            <Link href={`/learn/${CLEAR_TRACES_SLUG}`} className="font-semibold text-pd">
              {t("tracesLink")}
            </Link>
          </p>
        </section>

        <section aria-labelledby="pref">
          <h2 id="pref" className="mb-2 text-[15px] font-semibold">
            {t("preferences")}
          </h2>
          <div className="rounded-panel bg-sf">
            <div className={`${row} border-b border-bd`}>
              <span className="text-sm font-semibold">{tc("language")}</span>
              <SegmentedForm
                action={setLocale}
                name="locale"
                label={tc("language")}
                current={locale}
                options={locales.map((l) => ({ value: l, label: SHORT[l], lang: l }))}
              />
            </div>
            <div className={`${row} border-b border-bd`}>
              <span>
                <b className="block text-sm font-semibold">{t("country")}</b>
                <span className="block text-[12px] text-mu">{t("countryDesc")}</span>
              </span>
              <CountryMenu
                current={device.country}
                label={t("country")}
                names={
                  Object.fromEntries(countries.map((c) => [c, tcountry(c)])) as Record<
                    (typeof countries)[number],
                    string
                  >
                }
              />
            </div>
            <div className={row}>
              <span className="text-sm font-semibold">{t("theme")}</span>
              <SegmentedForm
                action={setTheme}
                name="theme"
                label={t("theme")}
                current={theme}
                options={[
                  { value: "auto", label: t("themeAuto") },
                  { value: "light", label: t("themeLight") },
                  { value: "dark", label: t("themeDark") },
                ]}
              />
            </div>
          </div>
        </section>

        {member && (
          <section aria-labelledby="account">
            <h2 id="account" className="mb-2 text-[15px] font-semibold">
              {t("account")}
            </h2>
            <div className="flex gap-2">
              <form action={signOut} className="flex flex-1">
                <button type="submit" className={`${buttonStyles.outline} flex-1 text-tx`}>
                  {ti("signOut")}
                </button>
              </form>
              <DeleteAccount
                labels={{
                  button: t("deleteAccount"),
                  title: t("deleteTitle"),
                  lead: t("deleteLead"),
                  phrase: ti("phraseLabel"),
                  postsLegend: t("postsLegend"),
                  postsDelete: t("postsDelete"),
                  postsKeep: t("postsKeep"),
                  confirm: t("confirmDelete"),
                  deleting: t("deleting"),
                  cancel: tc("cancel"),
                  close: tc("close"),
                  errors: {
                    invalid: ti("errorInvalid"),
                    wrong: t("errorWrong"),
                    staff: t("errorStaff"),
                    failed: ti("errorFailed"),
                  },
                }}
              />
            </div>
            <p className="mt-2.5 text-[12px] text-mu">{t("deleteNote")}</p>
            <p className="mt-1 text-[12px] text-mu">{ti("signOutHint")}</p>
          </section>
        )}

        <InfoFooter />
      </main>
    </>
  );
}
