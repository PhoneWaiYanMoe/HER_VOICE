import Link from "next/link";
import { cookies } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { signOut } from "@/app/actions/identity";
import { setAppIcon, setAutoLock, setCountry, setDisguise, setLocale, setTheme } from "@/app/actions/preferences";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Icon, type IconName } from "@/components/Icon";
import { InfoFooter } from "@/components/InfoFooter";
import { LOCALE_NAMES } from "@/components/LanguageMenu";
import { MascotAvatar } from "@/components/Mascot";
import { SegmentedForm } from "@/components/SegmentedForm";
import { DeleteAccount } from "@/components/me/DeleteAccount";
import { PickerRow } from "@/components/me/PickerRow";
import { QuickExitControls } from "@/components/me/QuickExitControls";
import { SwitchForm } from "@/components/me/SwitchForm";
import { buttonStyles, stagger } from "@/components/ui";
import { THEME_COOKIE, locales, toTheme, type Locale } from "@/i18n/config";
import { CLEAR_TRACES_SLUG, localized } from "@/lib/content";
import { getDeviceSettings } from "@/lib/device";
import { countries } from "@/lib/emergency";
import { getMeSummary } from "@/lib/library";
import { getMember } from "@/lib/session";

const group = "flex-none overflow-hidden rounded-group bg-sf";
const row = "flex min-h-14 items-center gap-3.5 border-b border-bd px-[18px] py-2 last:border-b-0";

function LinkRow({ href, icon, label, lang }: { href: string; icon: IconName; label: string; lang?: string }) {
  return (
    <Link href={href} className={`${row} text-tx no-underline`}>
      <Icon name={icon} className="shrink-0 text-pd" />
      <span lang={lang} className="flex-1 text-[15px] font-medium">
        {label}
      </span>
      <Icon name="chevron" size={16} className="shrink-0 text-mu" />
    </Link>
  );
}

/** ME-1…3 and the device-safety settings (SAFE-1, 2, 4, 5, 6), as screen 7 of the 2026-12-28 design. */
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
      <AppHeader title={t("title")} />
      <DemoBanner />
      <main className="mx-auto flex max-w-[760px] flex-col gap-3 px-4 pb-8">
        {member && summary ? (
          <section className="flex-none animate-rise rounded-card bg-deep px-5 pt-[18px] pb-3.5 text-on-deep">
            <div className="flex items-center gap-4">
              <MascotAvatar who={member.avatar} size={84} />
              <div className="min-w-0">
                <h2 className="text-[26px] leading-[1.2] font-bold tracking-[-0.03em]">{member.alias}</h2>
                <span className="text-[14px] text-on-deep-mu">{status}</span>
              </div>
            </div>
            <div className="mt-3 flex text-center">
              {[
                { href: "/space", n: summary.posts, label: t("statPosts") },
                { href: "#saved", n: summary.saved.articles.length, label: t("statSaved") },
                { href: "#saved", n: summary.saved.orgs.length, label: t("statContacts") },
              ].map((stat) => {
                const inner = (
                  <>
                    <b className="block text-[24px] font-bold tracking-[-0.03em]">{stat.n}</b>
                    {stat.label}
                  </>
                );
                const cls = "flex-1 py-1 text-[13px] leading-[1.3] text-on-deep no-underline";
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
          </section>
        ) : (
          <section className="flex flex-none animate-rise flex-col gap-3 rounded-card bg-sf p-5">
            <p className="text-[15px] text-tx-2">{t("noIdentity")}</p>
            <Link href="/start" className={buttonStyles.primary}>
              {th("continue")}
            </Link>
            <Link
              href="/restore"
              className="inline-flex min-h-11 items-center justify-center text-[15px] font-semibold text-pd"
            >
              {th("haveRecovery")}
            </Link>
          </section>
        )}

        {summary && summary.saved.orgs.length + summary.saved.articles.length > 0 && (
          <section id="saved" aria-labelledby="saved-title" className="scroll-mt-24 animate-rise" style={stagger(1)}>
            <h2 id="saved-title" className="mx-[18px] mb-1.5 text-[13px] font-semibold text-mu">
              {t("savedTitle")}
            </h2>
            <div className={group}>
              {summary.saved.orgs.map((org) => (
                <LinkRow key={org.id} href={`/hub?q=${encodeURIComponent(org.name)}`} icon="hub" label={org.name} />
              ))}
              {summary.saved.articles.map((article) => {
                const title = localized(article.title, locale);
                return (
                  <LinkRow
                    key={article.id}
                    href={`/learn/${article.slug}`}
                    icon="learn"
                    label={title.text}
                    lang={title.lang}
                  />
                );
              })}
            </div>
          </section>
        )}

        <section aria-label={t("safety")} className={`${group} animate-rise`} style={stagger(2)}>
          <div className={row}>
            <Icon name="exit" className="shrink-0 text-pd" />
            <span className="flex-1">
              <span className="block text-[15px] font-medium">{t("quickExit")}</span>
              <span className="block text-[12px] text-mu">{t("quickExitDesc")}</span>
            </span>
            <QuickExitControls tryLabel={t("tryIt")} shakeLabel={t("shakeEnable")} shakeOnLabel={t("shakeOn")} />
          </div>
          <SwitchForm
            id="disguise"
            icon="tab"
            action={setDisguise}
            checked={device.disguise}
            title={t("disguise")}
            description={t("disguiseDesc")}
          />
          <SwitchForm
            id="autolock"
            icon="lock"
            action={setAutoLock}
            checked={device.autoLockMinutes > 0}
            title={t("autolock")}
            description={t("autolockDesc")}
          />
          <div className={row}>
            <Icon name="app" className="shrink-0 text-pd" />
            <span className="flex-1">
              <span className="block text-[15px] font-medium">{t("appIcon")}</span>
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
          <LinkRow href={`/learn/${CLEAR_TRACES_SLUG}`} icon="trash" label={t("clearTraces")} />
        </section>
        <p className="mx-[18px] -mt-0.5 mb-0.5 text-[13px] text-mu">{t("safetyNote")}</p>

        <section aria-label={t("preferences")} className={`${group} animate-rise`} style={stagger(3)}>
          <PickerRow
            icon="globe"
            label={tc("language")}
            action={setLocale}
            name="locale"
            current={locale}
            options={locales.map((l) => ({ value: l, label: LOCALE_NAMES[l], lang: l }))}
          />
          <PickerRow
            icon="callOut"
            label={t("country")}
            action={setCountry}
            name="country"
            current={device.country}
            hint={t("countryDesc")}
            options={countries.map((c) => ({ value: c, label: tcountry(c) }))}
          />
          <PickerRow
            icon="sun"
            label={t("theme")}
            action={setTheme}
            name="theme"
            current={theme}
            last
            options={[
              { value: "auto", label: t("themeAuto") },
              { value: "light", label: t("themeLight") },
              { value: "dark", label: t("themeDark") },
            ]}
          />
        </section>

        {member && (
          <section aria-label={t("account")} className="flex flex-none flex-col items-center text-center">
            <div className="flex justify-center gap-7">
              <form action={signOut}>
                <button type="submit" className="h-11 px-2 text-[14px] font-semibold text-pd">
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
            <p className="mt-1 max-w-[46ch] text-[12px] text-mu">{ti("signOutHint")}</p>
            <p className="mt-1 max-w-[46ch] text-[12px] text-mu">{t("deleteNote")}</p>
          </section>
        )}

        <div className="flex justify-center">
          <InfoFooter />
        </div>
      </main>
    </>
  );
}
