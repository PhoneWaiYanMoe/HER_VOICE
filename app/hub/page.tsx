import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { z } from "zod";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Icon } from "@/components/Icon";
import { PageIntro } from "@/components/PageIntro";
import { SaveButton } from "@/components/SaveButton";
import { VerificationBadge } from "@/components/VerificationBadge";
import type { Locale } from "@/i18n/config";
import { localized, matchesSearch, orgCategories, type OrgCategory } from "@/lib/content";
import { getOrganizations, getSavedKeys } from "@/lib/library";
import { getMember } from "@/lib/session";

const querySchema = z.object({
  q: z.string().max(100).catch("").default(""),
  cat: z.enum(orgCategories).optional().catch(undefined),
});

const chip =
  "flex h-10 shrink-0 items-center rounded-chip border border-bd bg-bg px-3.5 text-[13px] text-mu no-underline aria-[current=true]:border-p aria-[current=true]:bg-p aria-[current=true]:font-semibold aria-[current=true]:text-on-p";
const actionBtn =
  "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-btn px-3.5 text-[14px] font-semibold whitespace-nowrap no-underline";

function hubHref(q: string, cat?: OrgCategory) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (cat) params.set("cat", cat);
  const qs = params.toString();
  return qs ? `/hub?${qs}` : "/hub";
}

/** HUB-1…4: public Support Hub. Search and filters are a GET form and links, so they work without JavaScript. */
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

  return (
    <>
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto flex max-w-[760px] flex-col gap-4 px-5 pt-6 pb-8">
        <PageIntro title={t("title")} sub={t("sub")} />

        <form action="/hub" role="search" className="contents">
          <label className="flex h-14 items-center gap-3 rounded-[14px] border border-bd bg-sf px-4 focus-within:border-p">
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

        <nav aria-label={t("filterLabel")} className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
          {[undefined, ...orgCategories].map((cat) => (
            <Link
              key={cat ?? "all"}
              href={hubHref(query.q, cat)}
              aria-current={query.cat === cat ? "true" : undefined}
              className={chip}
            >
              {cat ? tcat(cat) : t("all")}
            </Link>
          ))}
        </nav>

        <div className="flex min-h-6 items-center justify-between text-[13px] text-mu" role="status">
          {orgs.length > 0 && <span>{t("results", { count: results.length })}</span>}
          {filtered && (
            <Link href="/hub" className="font-semibold text-pd">
              {t("clear")}
            </Link>
          )}
        </div>

        {results.length === 0 ? (
          <p className="rounded-panel bg-sf p-5 text-[14px] text-tx-2">{orgs.length ? t("empty") : t("emptyAll")}</p>
        ) : (
          <div className="flex flex-col gap-1">
            {results.map(({ org, categories, description }) => {
              const verified = org.verification === "verified";
              const isSaved = saved.has(`org:${org.id}`);
              const checked = new Date(`${org.last_checked}T00:00:00Z`);
              return (
                <article
                  key={org.id}
                  className={verified ? "my-1 rounded-panel bg-tint p-5" : "border-b border-bd py-5 last:border-b-0"}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-[17px] font-semibold tracking-[-0.01em]">{org.name}</h2>
                    <VerificationBadge stage={org.verification} label={tv(org.verification)} />
                  </div>
                  {description.text && (
                    <p lang={description.lang} className="mt-1 text-[14px]">
                      {description.text}
                    </p>
                  )}
                  {description.fallback && <p className="mt-0.5 text-[12px] text-mu italic">{tc("notTranslated")}</p>}
                  <p className="mt-1.5 mb-3.5 text-[12px] text-mu">
                    {[categories.map((c) => tcat(c)).join(", "), org.city].filter(Boolean).join(" · ")}
                    <br />
                    {verified
                      ? t("confirmed", { date: day.format(checked) })
                      : `${t("checked", { date: month.format(checked) })} · ${
                          org.verification === "contacted" ? t("awaiting") : t("publicInfo")
                        }`}
                  </p>
                  <div className="flex gap-2">
                    {org.phone && (
                      <a
                        href={`tel:${org.phone.replace(/[^0-9+]/g, "")}`}
                        className={`${actionBtn} ${verified ? "bg-p text-on-p" : "border border-bd-strong bg-bg text-pd"}`}
                      >
                        <Icon name="phone" size={16} />
                        {verified ? t("callHotline") : `${t("call")} ${org.phone}`}
                      </a>
                    )}
                    {org.website && (
                      <a
                        href={org.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${actionBtn} border border-bd-strong bg-bg text-pd`}
                      >
                        {t("website")}
                      </a>
                    )}
                    <SaveButton
                      type="org"
                      id={org.id}
                      saved={isSaved}
                      signedIn={Boolean(member)}
                      label={isSaved ? t("unsave", { name: org.name }) : t("save", { name: org.name })}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <section aria-label={t("legendLabel")} className="mt-2 text-[13px]">
          <h2 className="font-semibold">{t("legendTitle")}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-1.5" aria-hidden="true">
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
      </main>
    </>
  );
}
