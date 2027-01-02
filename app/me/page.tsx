import Link from "next/link";
import { cookies } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { signOut } from "@/app/actions/identity";
import { setAppIcon, setAutoLock, setCountry, setDisguise, setLocale, setTheme } from "@/app/actions/preferences";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Headline } from "@/components/Headline";
import { Icon } from "@/components/Icon";
import { InfoFooter } from "@/components/InfoFooter";
import { LOCALE_NAMES } from "@/components/LanguageMenu";
import { MascotAvatar } from "@/components/Mascot";
import { Page } from "@/components/Page";
import { SegmentedForm } from "@/components/SegmentedForm";
import { WaveBand, WaveLine } from "@/components/Wave";
import { DeleteAccount } from "@/components/me/DeleteAccount";
import { PickerRow } from "@/components/me/PickerRow";
import { QuickExitControls } from "@/components/me/QuickExitControls";
import { SwitchForm } from "@/components/me/SwitchForm";
import { buttonStyles, display, heading } from "@/components/ui";
import { THEME_COOKIE, locales, toTheme, type Locale } from "@/i18n/config";
import { CLEAR_TRACES_SLUG, localized } from "@/lib/content";
import { getDeviceSettings } from "@/lib/device";
import { countries } from "@/lib/emergency";
import { getMeSummary } from "@/lib/library";
import { enter, PUSH } from "@/lib/motion";
import { getMember } from "@/lib/session";

const panel = "flex-none overflow-hidden rounded-[26px] bg-paper";
const row = "flex min-h-[65px] items-center gap-3 border-b border-mist px-[18px] py-[13px] last:border-b-0";
/** Saved items shown before "Show all". */
const SAVED_FIRST = 5;
const sectionTitle = `${heading} mb-3 px-1 text-[23px] [&:lang(my)]:text-[20px]`;

function RowText({ title, sub, lang }: { title: string; sub: string; lang?: string }) {
  return (
    <span className="min-w-0 flex-1 leading-[1.4]">
      <span lang={lang} className="block text-[14px] font-semibold">
        {title}
      </span>
      <span className="block text-[12px] leading-[1.45] text-mu">{sub}</span>
    </span>
  );
}

function SavedRow({ href, title, sub, lang }: { href: string; title: string; sub: string; lang?: string }) {
  return (
    <Link href={href} className={`${row} text-tx no-underline`}>
      <RowText title={title} sub={sub} lang={lang} />
      <Icon name="chevron" size={18} className="shrink-0 text-mu" />
    </Link>
  );
}

/** ME-1…3 and the device-safety settings (SAFE-1, 2, 4, 5, 6), as Figma screen 11. */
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
  const [aliasName = "", ...aliasRest] = member?.alias.split(" ") ?? [];
  const savedRows = summary
    ? [
        ...summary.saved.orgs.map((org) => (
          <SavedRow
            key={org.id}
            href={`/hub?q=${encodeURIComponent(org.name)}`}
            title={org.name}
            sub={t("savedServices")}
          />
        )),
        ...summary.saved.articles.map((article) => {
          const title = localized(article.title, locale);
          return (
            <SavedRow
              key={article.id}
              href={`/learn/${article.slug}`}
              title={title.text}
              lang={title.lang}
              sub={t("savedGuides")}
            />
          );
        }),
      ]
    : [];

  return (
    <Page bg="mist">
      <div className="relative bg-deep text-white">
        <AppHeader dark />
        <DemoBanner dark />
        <div className="mx-auto max-w-[760px] px-6 pt-4 pb-[78px] wide:max-w-[1200px] wide:px-10">
          {member ? (
            <div className="flex items-center gap-[22px]">
              <div {...enter({ delay: 0.1, scale: 0.3, move: 0.8, fade: false, spring: true }, "shrink-0")}>
                <MascotAvatar who={member.avatar} size={104} />
              </div>
              <div className="min-w-0">
                <h1 className={`${display} text-[40px] wide:text-[56px]`}>
                  <Headline by="letter" total={0.7} rise={20}>
                    {aliasRest.length > 0 ? [aliasName, aliasRest.join(" ")] : aliasName}
                  </Headline>
                </h1>
                <p className="mt-2 text-[13px] text-on-deep-mu">{status}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <h1 className={`${display} text-[40px] wide:text-[76px]`}>
                <Headline by="letter" total={0.7} rise={20}>
                  {t("title")}
                </Headline>
              </h1>
              <p className="text-[15px] text-on-deep-mu">{t("noIdentity")}</p>
              <div className="contents wide:mt-2 wide:flex wide:items-center wide:gap-3">
                <Link href="/start" transitionTypes={PUSH} className={`${buttonStyles.white} wide:min-w-[280px]`}>
                  {th("continue")}
                </Link>
                <Link href="/restore" transitionTypes={PUSH} className={buttonStyles.quiet}>
                  {th("haveRecovery")}
                </Link>
              </div>
            </div>
          )}
        </div>
        <WaveLine
          amp={14}
          width={4}
          draw={{ delay: 0.4, duration: 0.9 }}
          className="absolute inset-x-0 bottom-[26px]"
        />
      </div>

      <WaveBand band="mist" amp={12} className="-mt-[46px] flex-1">
        <main className="mx-auto flex max-w-[760px] flex-col gap-[26px] px-5 pt-[66px] pb-8 wide:grid wide:max-w-[1200px] wide:grid-cols-2 wide:items-start wide:gap-x-12 wide:gap-y-10 wide:px-10">
          {member && summary && (
            <div {...enter({ delay: 0.6, y: 24 }, "-mt-2 flex text-center wide:col-span-2")}>
              {[
                { href: "/space", n: summary.posts, label: t("statPosts") },
                { href: "#saved", n: summary.saved.articles.length, label: t("statSaved") },
                { href: "#saved", n: summary.saved.orgs.length, label: t("statContacts") },
              ].map((stat) => {
                const inner = (
                  <>
                    <b className={`${display} block text-[36px] text-pd`}>{stat.n}</b>
                    <span className="text-[13px] text-mu">{stat.label}</span>
                  </>
                );
                const cls = "flex-1 no-underline";
                // A count links to its list only when there is something to see.
                return stat.n > 0 ? (
                  <Link key={stat.label} href={stat.href} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <span key={stat.label} className={cls}>
                    {inner}
                  </span>
                );
              })}
            </div>
          )}

          <div className="contents wide:flex wide:flex-col wide:gap-[34px]">
            {summary && (
              <section id="saved" aria-labelledby="saved-title" {...enter({ delay: 0.8, y: 40 }, "scroll-mt-24")}>
                <h2 id="saved-title" className={sectionTitle}>
                  {t("savedTitle")}
                </h2>
                <div className={panel}>
                  {savedRows.length === 0 && <p className="px-[18px] py-4 text-[13px] text-mu">{t("savedEmpty")}</p>}
                  {savedRows.slice(0, SAVED_FIRST)}
                  {/* A long saved list stays short: the rest opens on request. */}
                  {savedRows.length > SAVED_FIRST && (
                    <details className="group">
                      <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-center gap-1.5 text-[14px] font-semibold text-pd group-open:hidden [&::-webkit-details-marker]:hidden">
                        {t("savedShowAll", { count: savedRows.length })}
                        <Icon name="chevron" size={16} className="rotate-90" />
                      </summary>
                      <div>{savedRows.slice(SAVED_FIRST)}</div>
                    </details>
                  )}
                </div>
              </section>
            )}

            <section aria-labelledby="safety-title" {...enter({ delay: 0.95, y: 40 })}>
              <h2 id="safety-title" className={sectionTitle}>
                {t("safety")}
              </h2>
              <div className={panel}>
                <div className={row}>
                  <RowText title={t("quickExit")} sub={t("quickExitDesc")} />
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
                  <RowText title={t("appIcon")} sub={t("appIconDesc")} />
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
              <p className="mt-3 px-1 text-[13px] leading-[1.45] text-mu">{t("safetyNote")}</p>
              <Link
                href={`/learn/${CLEAR_TRACES_SLUG}`}
                transitionTypes={PUSH}
                className="inline-flex min-h-11 items-center px-1 text-[13px] font-semibold text-pd"
              >
                {t("tracesLink")}
              </Link>
            </section>
          </div>

          <div className="contents wide:flex wide:flex-col wide:gap-[34px]">
            <section aria-labelledby="prefs-title" {...enter({ delay: 1.1, y: 40 })}>
              <h2 id="prefs-title" className={sectionTitle}>
                {t("preferences")}
              </h2>
              <div className={panel}>
                <div className={row}>
                  <span className="flex-1 text-[14px] font-semibold">{tc("language")}</span>
                  <SegmentedForm
                    action={setLocale}
                    name="locale"
                    label={tc("language")}
                    current={locale}
                    options={locales.map((l) => ({ value: l, label: l.toUpperCase(), title: LOCALE_NAMES[l] }))}
                  />
                </div>
                <PickerRow
                  label={t("country")}
                  action={setCountry}
                  name="country"
                  current={device.country}
                  hint={t("countryDesc")}
                  options={countries.map((c) => ({ value: c, label: tcountry(c) }))}
                />
                <div className={row}>
                  <span className="flex-1 text-[14px] font-semibold">{t("theme")}</span>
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
              <section aria-labelledby="account-title" {...enter({ delay: 1.25, y: 40 })}>
                <h2 id="account-title" className={sectionTitle}>
                  {t("account")}
                </h2>
                <div className="flex gap-2">
                  <form action={signOut} className="flex flex-1">
                    <button
                      type="submit"
                      className="h-[50px] flex-1 rounded-full bg-paper text-[15px] font-semibold text-pd transition-[scale] active:scale-[.97]"
                    >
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
                <p className="mt-3 px-1 text-[12px] leading-[1.45] text-mu">{t("deleteNote")}</p>
                <p className="mt-2 px-1 text-[12px] leading-[1.45] text-mu">{ti("signOutHint")}</p>
              </section>
            )}
          </div>

          <InfoFooter />
        </main>
      </WaveBand>
    </Page>
  );
}
