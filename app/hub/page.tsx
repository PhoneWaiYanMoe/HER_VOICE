import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { z } from "zod";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Headline } from "@/components/Headline";
import { Icon } from "@/components/Icon";
import { Page } from "@/components/Page";
import { SaveButton } from "@/components/SaveButton";
import { VerificationBadge } from "@/components/VerificationBadge";
import { WaveBand } from "@/components/Wave";
import { buttonStyles, chips, display, heading } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import { localized, orgCategories, type OrgCategory } from "@/lib/content";
import {
  ORG_PAGE,
  ORG_SHOW_MAX,
  getOrgCities,
  getSavedKeys,
  searchOrganizations,
  type Organization,
} from "@/lib/library";
import { enter } from "@/lib/motion";
import { showParam } from "@/lib/paging";
import { getMember } from "@/lib/session";

const querySchema = z.object({
  q: z.string().max(100).catch("").default(""),
  cat: z.enum(orgCategories).optional().catch(undefined),
  city: z.string().max(80).optional().catch(undefined),
  show: showParam(ORG_PAGE, ORG_SHOW_MAX),
});

type HubQuery = { q: string; cat?: OrgCategory; city?: string; show?: number };

function hubHref({ q, cat, city, show }: HubQuery) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (cat) params.set("cat", cat);
  if (city) params.set("city", city);
  if (show && show > ORG_PAGE) params.set("show", String(show));
  const qs = params.toString();
  return qs ? `/hub?${qs}` : "/hub";
}

const MENU_ITEM =
  "flex min-h-11 items-center rounded-[16px] px-3 text-[14px] text-tx no-underline aria-[current=true]:bg-lilac aria-[current=true]:font-semibold aria-[current=true]:text-pd";

/**
 * HUB-1…4: the public Support Hub (Figma screen 8). Search and filters are a
 * GET form and links, so the page works without JavaScript. Search and
 * paging run in the database (lib/library.ts), ORG_PAGE services at a time
 * with "More services". The first verified partner in the results is the
 * deep violet card; the rest sit on the white wave below.
 */
export default async function HubPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const parsed = querySchema.parse(await searchParams);
  const [t, tc, tcat, tv, locale, member, cities] = await Promise.all([
    getTranslations("hub"),
    getTranslations("common"),
    getTranslations("categories"),
    getTranslations("verification"),
    getLocale() as Promise<Locale>,
    getMember(),
    getOrgCities(),
  ]);
  // Only a city that has services counts as a filter.
  const query = { ...parsed, city: parsed.city && cities.includes(parsed.city) ? parsed.city : undefined };
  const [{ orgs, total }, saved] = await Promise.all([
    searchOrganizations({
      q: query.q,
      cat: query.cat,
      city: query.city,
      show: query.show,
      labels: {
        categories: Object.fromEntries(orgCategories.map((c) => [c, tcat(c)])) as Record<OrgCategory, string>,
        verification: { listed: tv("listed"), contacted: tv("contacted"), verified: tv("verified") },
      },
    }),
    getSavedKeys(member?.id),
  ]);
  const month = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" });
  const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" });

  const entries = orgs.map((org) => {
    const categories = org.categories.filter((c): c is OrgCategory => (orgCategories as readonly string[]).includes(c));
    return { org, categories, description: localized(org.description, locale) };
  });
  type Entry = (typeof entries)[number];
  const filtered = Boolean(query.q || query.cat || query.city);
  // The opening sequence is for arriving on the page; a search should answer at once.
  const arriving = !filtered;
  // Verified partners come first, so the card is the first result when there is one.
  const featured = entries[0]?.org.verification === "verified" ? entries[0] : undefined;
  const rest = featured ? entries.slice(1) : entries;
  const more = total > orgs.length;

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
  const save = (org: Organization, tone: "mist" | "violet" = "mist") => {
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
    <Page bg="lilac" foot="paper">
      <AppHeader />
      <DemoBanner />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-[760px] px-5 pt-2.5 wide:grid wide:max-w-[1200px] wide:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] wide:items-end wide:gap-x-12 wide:px-10">
          <div>
            <h1
              className={`${display} text-[50px] wide:text-[clamp(54px,4.9vw,76px)] wide:text-balance [&:lang(my)]:text-[34px] wide:[&:lang(my)]:text-[50px]`}
            >
              <Headline total={0.7}>{t("title")}</Headline>
            </h1>
            <p className="mt-1.5 text-[16px] leading-[1.45] text-mu">{t("sub")}</p>
          </div>

          <form action="/hub" role="search" {...enter({ delay: 0.35, y: 24 }, "mt-4 wide:mt-0")}>
            <label className="flex h-14 items-center gap-3 rounded-full border-[1.5px] border-transparent bg-paper px-5 transition-colors focus-within:border-p">
              <Icon name="search" size={22} className="shrink-0 text-mu" />
              <span className="sr-only">{t("searchLabel")}</span>
              <input
                type="search"
                name="q"
                defaultValue={query.q}
                maxLength={100}
                placeholder={t("searchPlaceholder")}
                className="min-w-0 flex-1 bg-transparent text-[16px] text-tx outline-none placeholder:text-mu"
              />
              {query.cat && <input type="hidden" name="cat" value={query.cat} />}
              {query.city && <input type="hidden" name="city" value={query.city} />}
              <button type="submit" className="sr-only">
                {t("search")}
              </button>
            </label>
          </form>

          <nav
            aria-label={t("filterLabel")}
            className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] wide:col-span-2 wide:mx-0 wide:mt-6 wide:flex-wrap wide:overflow-visible wide:px-0"
          >
            {[undefined, ...orgCategories].map((cat) => (
              <Link
                key={cat ?? "all"}
                href={hubHref({ q: query.q, cat, city: query.city })}
                aria-current={query.cat === cat ? "true" : undefined}
                className={chips.paper}
              >
                {cat ? tcat(cat) : t("all")}
              </Link>
            ))}
          </nav>

          <div className="relative z-20 mt-3 flex items-center gap-3 text-[13px] text-mu wide:col-span-2">
            {cities.length > 1 && (
              <details className="relative">
                <summary
                  aria-label={t("cityLabel")}
                  className="flex h-11 cursor-pointer list-none items-center gap-1.5 rounded-full bg-paper px-4 text-[14px] font-semibold text-pd [&::-webkit-details-marker]:hidden"
                >
                  {query.city ?? t("allCities")}
                  <Icon name="chevron" size={16} className="rotate-90" />
                </summary>
                <ul className="absolute left-0 mt-1 flex max-h-72 w-60 flex-col overflow-y-auto rounded-[22px] bg-paper p-1.5 shadow-[0_10px_30px_rgba(43,18,69,.18)]">
                  {[undefined, ...cities].map((city) => (
                    <li key={city ?? "all"}>
                      <Link
                        href={hubHref({ q: query.q, cat: query.cat, city })}
                        aria-current={query.city === city ? "true" : undefined}
                        className={MENU_ITEM}
                      >
                        {city ?? t("allCities")}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <span role="status" className="ml-auto">
              {total > 0 && t("results", { count: total })}
            </span>
            {filtered && (
              <Link href="/hub" className="inline-flex min-h-11 items-center font-semibold text-pd">
                {t("clear")}
              </Link>
            )}
          </div>

          {total === 0 && (
            <p className="mt-1 mb-6 wide:col-span-2 wide:mt-3 rounded-[26px] bg-paper p-5 text-[15px] text-tx-2">
              {filtered ? t("empty") : t("emptyAll")}
            </p>
          )}

          {featured && (
            <article
              {...enter(
                { delay: arriving ? 0.6 : 0, y: 60 },
                "relative z-10 mt-2 rounded-[32px] bg-deep p-[22px] text-white wide:col-span-2 wide:mt-3 wide:grid wide:grid-cols-[minmax(0,1fr)_320px] wide:items-center wide:gap-12 wide:rounded-[40px] wide:p-9",
              )}
            >
              <div>
                <span className="text-[13px] font-semibold text-gold">{tv("verified")}</span>
                <h2
                  className={`${display} mt-1.5 text-[34px] wide:text-[52px] [&:lang(my)]:text-[26px] wide:[&:lang(my)]:text-[36px]`}
                >
                  {featured.org.name}
                </h2>
                <p className="mt-2 text-[15px] text-on-deep-mu">{where(featured)}</p>
                {featured.description.text && (
                  <p
                    lang={featured.description.lang}
                    className="mt-2 text-[14px] leading-[1.45] wide:max-w-[60ch] wide:text-[16px]"
                  >
                    {featured.description.text}
                  </p>
                )}
                {featured.description.fallback && (
                  <p className="mt-0.5 text-[12px] text-on-deep-mu">{tc("notTranslated")}</p>
                )}
                <p className="mt-1.5 text-[12px] text-on-deep-mu">{checkedLine(featured.org)}</p>
              </div>
              <div className="mt-4 flex flex-col gap-2 wide:mt-0">
                {featured.org.phone && (
                  <a
                    href={tel(featured.org.phone)}
                    className="inline-flex h-[62px] animate-call items-center justify-center gap-2 rounded-full bg-white text-[15px] font-semibold text-[#5c3585] no-underline transition-[scale] active:scale-[.97]"
                  >
                    <Icon name="phone" size={20} />
                    {t("callHotline")}
                  </a>
                )}
                <div className="flex gap-2 pt-1">
                  {featured.org.website && (
                    <a
                      href={featured.org.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-12 flex-1 items-center justify-center rounded-full bg-violet text-[15px] font-semibold text-white no-underline"
                    >
                      {t("website")}
                    </a>
                  )}
                  {save(featured.org, "violet")}
                </div>
              </div>
            </article>
          )}
        </div>

        <WaveBand band="paper" amp={12} className={`flex-1 ${featured ? "-mt-[12px]" : "mt-2"}`}>
          <div className="mx-auto w-full max-w-[760px] px-5 pt-16 pb-10 wide:max-w-[1200px] wide:px-10">
            {rest.length > 0 && (
              // Compact rows, so a long list stays scannable: name, stage, where, a short
              // description and a quick Call. Tapping a row opens the rest.
              <ul className="flex flex-col wide:grid wide:grid-cols-2 wide:gap-x-12">
                {rest.map((entry, i) => {
                  const { org, description } = entry;
                  return (
                    <li
                      key={org.id}
                      // "More services" jumps here: the first newly shown service.
                      id={`s-${i + (featured ? 1 : 0)}`}
                      {...enter(
                        { delay: arriving && i < ORG_PAGE ? 1.1 + Math.min(i, 3) * 0.15 : 0, y: 40 },
                        "flex scroll-mt-24 items-start gap-3 border-b border-mist py-4 first:pt-0 last:border-b-0 wide:py-6 wide:first:pt-6 wide:last:border-b",
                      )}
                    >
                      <details className="group min-w-0 flex-1">
                        <summary className="flex cursor-pointer list-none flex-col gap-1 [&::-webkit-details-marker]:hidden">
                          <h2 className={`${heading} text-[21px] [&:lang(my)]:text-[18px]`}>{org.name}</h2>
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <VerificationBadge stage={org.verification} label={tv(org.verification)} />
                            <span className="text-[12px] leading-[1.45] text-mu">{where(entry)}</span>
                          </span>
                          {description.text && (
                            <span
                              lang={description.lang}
                              className="mt-0.5 line-clamp-2 text-[14px] leading-[1.45] text-tx-2 group-open:line-clamp-none"
                            >
                              {description.text}
                            </span>
                          )}
                          <span className="inline-flex min-h-9 items-center gap-1 text-[13px] font-semibold text-pd">
                            <span className="group-open:hidden">{t("details")}</span>
                            <span className="hidden group-open:inline">{t("less")}</span>
                            <Icon
                              name="chevron"
                              size={14}
                              className="rotate-90 transition-transform group-open:-rotate-90"
                            />
                          </span>
                        </summary>
                        <div className="flex flex-col gap-2 pb-1">
                          {description.fallback && <p className="text-[12px] text-mu">{tc("notTranslated")}</p>}
                          <p className="text-[12px] leading-[1.45] text-mu">{checkedLine(org)}</p>
                          <div className="flex gap-2 pt-1">
                            {org.website && (
                              <a
                                href={org.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`${buttonStyles.mist} flex-1`}
                              >
                                {t("website")}
                              </a>
                            )}
                            {save(org)}
                          </div>
                        </div>
                      </details>
                      {org.phone && (
                        <a
                          href={tel(org.phone)}
                          aria-label={t("callName", { name: org.name })}
                          className="grid size-12 shrink-0 place-items-center rounded-full bg-mist text-pd transition-[scale] active:scale-[.94]"
                        >
                          <Icon name="phone" size={20} />
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {more && (
              <div className="mt-6 flex flex-col items-center gap-2 text-center">
                <p className="text-[13px] text-mu">{t("showing", { shown: orgs.length, total })}</p>
                <Link
                  href={`${hubHref({ ...query, show: query.show + ORG_PAGE })}#s-${orgs.length}`}
                  className={`${buttonStyles.mist} w-full max-w-[320px]`}
                >
                  {t("more")}
                </Link>
              </div>
            )}

            <section aria-label={t("legendLabel")} className={rest.length > 0 ? "mt-[38px]" : ""}>
              <h2 className={`${heading} text-[22px]`}>{t("legendTitle")}</h2>
              <ul className="mt-3 flex flex-col gap-1.5 text-[13px] leading-[1.45] text-mu wide:grid wide:grid-cols-3 wide:gap-10">
                <li>{t("legendListed")}</li>
                <li>{t("legendContacted")}</li>
                <li>{t("legendVerified")}</li>
              </ul>
            </section>
          </div>
        </WaveBand>
      </main>
    </Page>
  );
}
