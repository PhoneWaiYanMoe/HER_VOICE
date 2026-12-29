import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { z } from "zod";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Icon, type IconName } from "@/components/Icon";
import { SaveButton } from "@/components/SaveButton";
import { VerificationBadge } from "@/components/VerificationBadge";
import { buttonStyles, stagger } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import { localized, matchesSearch, orgCategories, type OrgCategory } from "@/lib/content";
import { getOrganizations, getSavedKeys, type Organization } from "@/lib/library";
import { getMember } from "@/lib/session";

const querySchema = z.object({
  q: z.string().max(100).catch("").default(""),
  cat: z.enum(orgCategories).optional().catch(undefined),
});

/** First letter or digit of a name, for the round tile ("[Demo] CSAGA" → "D"). */
function initial(name: string) {
  return (name.match(/[\p{L}\p{N}]/u)?.[0] ?? "•").toLocaleUpperCase();
}

const CATEGORY_ICON: Record<OrgCategory, IconName> = {
  hotline: "callOut",
  counselling: "space",
  legal: "scales",
  shelter: "home",
  lgbtq: "flag",
  health: "pulse",
  migrants: "globe",
};

function hubHref(q: string, cat?: OrgCategory) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (cat) params.set("cat", cat);
  const qs = params.toString();
  return qs ? `/hub?${qs}` : "/hub";
}

/**
 * HUB-1…4: public Support Hub, as "Find help" (2026-12-28 design). Search and
 * filters are a GET form and links, and each service row is a <details>, so
 * the page works without JavaScript. The first verified partner in the
 * results is shown as the large violet card.
 */
export default async function HubPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = querySchema.parse(await searchParams);
  const [t, tc, tcat, tv, locale, member, orgs] = await Promise.all([
    getTranslations("hub"),
    getTranslations("common"),
    getTranslations("categories"),
    getTranslations("verification"),
    getLocale() as Promise<Locale>,
    getMember(),
    getOrganizations(),
  ]);
  const saved = await getSavedKeys(member?.id);
  const month = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" });
  const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" });

  const entries = orgs.map((org) => {
    const categories = org.categories.filter((c): c is OrgCategory => (orgCategories as readonly string[]).includes(c));
    return { org, categories, description: localized(org.description, locale) };
  });
  type Entry = (typeof entries)[number];
  const results = entries.filter(
    ({ org, categories, description }) =>
      (!query.cat || categories.includes(query.cat)) &&
      matchesSearch(query.q, [
        org.name,
        org.city ?? "",
        description.text,
        ...categories.map((c) => tcat(c)),
        tv(org.verification),
      ]),
  );
  const filtered = Boolean(query.q || query.cat);
  const featured = results.find(({ org }) => org.verification === "verified");
  const rest = results.filter((entry) => entry !== featured);

  const where = ({ org, categories }: Entry) =>
    [categories.map((c) => tcat(c)).join(", "), org.city].filter(Boolean).join(" · ");
  const checkedLine = (org: Organization) => {
    const checked = new Date(`${org.last_checked}T00:00:00Z`);
    return org.verification === "verified"
      ? t("confirmed", { date: day.format(checked) })
      : `${t("checked", { date: month.format(checked) })} · ${
          org.verification === "contacted" ? t("awaiting") : t("publicInfo")
        }`;
  };
  const save = (org: Organization, tone?: "deep") => {
    const isSaved = saved.has(`org:${org.id}`);
    return (
      <SaveButton
        type="org"
        id={org.id}
        saved={isSaved}
        signedIn={Boolean(member)}
        tone={tone}
        label={isSaved ? t("unsave", { name: org.name }) : t("save", { name: org.name })}
      />
    );
  };
  const tel = (phone: string) => `tel:${phone.replace(/[^0-9+]/g, "")}`;

  return (
    <>
      <AppHeader title={t("title")} />
      <DemoBanner />
      <main className="mx-auto flex max-w-[760px] flex-col px-5 pt-1 pb-6">
        <form action="/hub" role="search" className="mb-5">
          <label className="flex h-[54px] items-center gap-3 rounded-full border border-transparent bg-sf px-5 focus-within:border-p">
            <Icon name="search" size={20} className="shrink-0 text-mu" />
            <span className="sr-only">{t("searchLabel")}</span>
            <input
              type="search"
              name="q"
              defaultValue={query.q}
              maxLength={100}
              placeholder={t("searchPlaceholder")}
              className="min-w-0 flex-1 bg-transparent text-tx outline-none placeholder:text-mu"
            />
            {query.cat && <input type="hidden" name="cat" value={query.cat} />}
            <button type="submit" className="sr-only">
              {t("search")}
            </button>
          </label>
        </form>

        {/* Kinds of help. Tapping the chosen one again shows all. */}
        <nav
          aria-label={t("filterLabel")}
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        >
          {orgCategories.map((cat, i) => (
            <Link
              key={cat}
              style={stagger(i)}
              href={hubHref(query.q, query.cat === cat ? undefined : cat)}
              aria-current={query.cat === cat ? "true" : undefined}
              className="group flex w-[76px] shrink-0 animate-pop flex-col items-center gap-2 text-center text-[13px] leading-tight font-medium text-tx no-underline"
            >
              <span className="grid size-[68px] place-items-center rounded-[24px] bg-tint text-pd transition-[translate,scale,background-color,color] duration-200 group-hover:-translate-y-1 group-active:scale-90 group-aria-[current=true]:bg-p group-aria-[current=true]:text-on-p">
                <Icon name={CATEGORY_ICON[cat]} size={30} />
              </span>
              {tcat(cat)}
            </Link>
          ))}
        </nav>

        <div className="mt-3 flex min-h-6 items-center justify-between text-[13px] text-mu" role="status">
          {orgs.length > 0 && <span>{t("results", { count: results.length })}</span>}
          {filtered && (
            <Link href="/hub" className="inline-flex min-h-11 items-center font-semibold text-pd">
              {t("clear")}
            </Link>
          )}
        </div>

        {results.length === 0 && (
          <p className="mt-2 rounded-group bg-sf p-5 text-[14px] text-tx-2">
            {orgs.length ? t("empty") : t("emptyAll")}
          </p>
        )}

        {featured && (
          <article className="mt-3 mb-3.5 animate-rise rounded-card bg-deep p-[22px] text-on-deep" style={stagger(2)}>
            <span className="text-[13px] font-semibold text-on-deep-mu">{tv("verified")}</span>
            <h2 className="mt-1 text-[28px] leading-[1.15] font-bold tracking-[-0.03em]">{featured.org.name}</h2>
            <p className="mt-1.5 text-[15px] text-on-deep-mu">{where(featured)}</p>
            {featured.description.text && (
              <p lang={featured.description.lang} className="mt-3 text-[14px]">
                {featured.description.text}
              </p>
            )}
            {featured.description.fallback && (
              <p className="mt-0.5 text-[12px] text-on-deep-mu italic">{tc("notTranslated")}</p>
            )}
            <p className="mt-2 text-[12px] text-on-deep-mu">{checkedLine(featured.org)}</p>
            <div className="mt-5 flex flex-col gap-2">
              {featured.org.phone && (
                <a
                  href={tel(featured.org.phone)}
                  className="flex h-[58px] items-center justify-center gap-2.5 rounded-full bg-on-deep text-[17px] font-semibold text-deep no-underline"
                >
                  <Icon name="callOut" size={22} />
                  {t("callHotline")}
                </a>
              )}
              <div className="flex gap-2">
                {featured.org.website && (
                  <a
                    href={featured.org.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-12 flex-1 items-center justify-center rounded-full border border-white/40 text-[14px] font-semibold text-on-deep no-underline"
                  >
                    {t("website")}
                  </a>
                )}
                {save(featured.org, "deep")}
              </div>
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <ul>
            {rest.map((entry, i) => {
              const { org, description } = entry;
              return (
                <li key={org.id} className="animate-rise border-b border-bd last:border-b-0" style={stagger(i + 3)}>
                  <details className="group">
                    <summary className="flex min-h-[74px] cursor-pointer list-none items-center gap-3.5 py-[13px] [&::-webkit-details-marker]:hidden">
                      <span
                        aria-hidden="true"
                        className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-sf text-[18px] font-bold text-pd"
                      >
                        {initial(org.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <b className="block text-[16px] font-semibold">{org.name}</b>
                        <span className="block text-[13px] text-mu">{where(entry)}</span>
                      </span>
                      <span className="shrink-0 text-[12px] font-semibold text-mu">{tv(org.verification)}</span>
                      <Icon
                        name="chevron"
                        size={18}
                        className="shrink-0 text-mu transition-transform group-open:rotate-90"
                      />
                    </summary>
                    <div className="pb-4 pl-[62px]">
                      {description.text && (
                        <p lang={description.lang} className="text-[14px]">
                          {description.text}
                        </p>
                      )}
                      {description.fallback && (
                        <p className="mt-0.5 text-[12px] text-mu italic">{tc("notTranslated")}</p>
                      )}
                      <p className="mt-1.5 mb-3 text-[12px] text-mu">{checkedLine(org)}</p>
                      <div className="flex flex-wrap gap-2">
                        {org.phone && (
                          <a href={tel(org.phone)} className={`${buttonStyles.soft} gap-2`}>
                            <Icon name="callOut" size={16} />
                            {`${t("call")} ${org.phone}`}
                          </a>
                        )}
                        {org.website && (
                          <a
                            href={org.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={buttonStyles.outline}
                          >
                            {t("website")}
                          </a>
                        )}
                        {save(org)}
                      </div>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        )}

        <details className="mt-4 self-center text-center text-[13px]">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center font-semibold text-pd [&::-webkit-details-marker]:hidden">
            {t("legendTitle")}
          </summary>
          <section aria-label={t("legendLabel")} className="mt-1 rounded-group bg-sf p-4 text-left">
            <div className="flex flex-wrap items-center gap-1.5" aria-hidden="true">
              <VerificationBadge stage="listed" label={tv("listed")} />
              <Icon name="arrow" size={14} className="text-mu" />
              <VerificationBadge stage="contacted" label={tv("contacted")} />
              <Icon name="arrow" size={14} className="text-mu" />
              <VerificationBadge stage="verified" label={tv("verified")} />
            </div>
            <ul className="mt-2 flex flex-col gap-0.5 text-mu">
              <li>{t("legendListed")}</li>
              <li>{t("legendContacted")}</li>
              <li>{t("legendVerified")}</li>
            </ul>
          </section>
        </details>
      </main>
    </>
  );
}
