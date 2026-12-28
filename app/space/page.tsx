import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { PageIntro } from "@/components/PageIntro";
import { Composer } from "@/components/space/Composer";
import { OwnUnpublishedCard, PostCard } from "@/components/space/PostCard";
import { buttonStyles } from "@/components/ui";
import { locales, type Locale } from "@/i18n/config";
import { feedQuerySchema, getFeed, type FeedQuery } from "@/lib/feed";
import { getMember } from "@/lib/session";
import { tags } from "@/lib/space";

function feedHref(query: FeedQuery): string {
  const params = new URLSearchParams();
  if (query.tag) params.set("tag", query.tag);
  if (query.lang) params.set("lang", query.lang);
  if (query.before) params.set("before", query.before);
  const qs = params.toString();
  return qs ? `/space?${qs}` : "/space";
}

const chip =
  "flex h-10 shrink-0 items-center rounded-chip border px-3.5 text-[13px] no-underline aria-[current=true]:border-p aria-[current=true]:bg-p aria-[current=true]:font-semibold aria-[current=true]:text-on-p";

/** SS-4, SS-5, SS-8: the SafeSpace feed. Filters are links, so they work without JavaScript. */
export default async function SpacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const query = feedQuerySchema.parse({ tag: raw.tag, lang: raw.lang, before: raw.before });
  const [t, locale, member] = await Promise.all([getTranslations("space"), getLocale(), getMember()]);
  const { mine, posts, nextBefore } = await getFeed(query, member?.id ?? null);

  // The interface language is offered first (SS-4).
  const langOrder = [locale as Locale, ...locales.filter((l) => l !== locale)];
  const viewer = { memberId: member?.id ?? null };

  return (
    <>
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto max-w-[760px] pb-8">
        <div className="flex flex-col gap-4 px-5 pt-6 pb-4">
          <PageIntro title={t("title")} sub={t("sub")} />
          {member ? (
            <Composer trusted={member.trust === "trusted" || member.role !== "member"} />
          ) : (
            <div className="flex flex-col gap-3 rounded-panel bg-sf p-5">
              <p className="text-[14px] text-tx-2">{t("signInToPost")}</p>
              <Link href="/start" className={buttonStyles.primary}>
                {t("getStarted")}
              </Link>
            </div>
          )}
          <nav aria-label={t("filterTopic")} className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
            {[undefined, ...tags].map((tag) => (
              <Link
                key={tag ?? "all"}
                href={feedHref({ ...query, tag, before: undefined })}
                aria-current={query.tag === tag ? "true" : undefined}
                className={`${chip} border-bd bg-bg text-mu`}
              >
                {t(`tags.${tag ?? "all"}`)}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 px-5 text-[13px] text-mu">
          {t("postsIn")} <span className="text-tx">{query.lang ? t(`langs.${query.lang}`) : t("langAll")}</span>
          <details className="relative ml-auto">
            <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold text-pd [&::-webkit-details-marker]:hidden">
              {t("change")}
            </summary>
            <ul className="absolute right-0 z-10 mt-1 flex w-52 flex-col rounded-btn border border-bd bg-bg p-1 shadow-lg">
              {[undefined, ...langOrder].map((lang) => (
                <li key={lang ?? "all"}>
                  <Link
                    href={feedHref({ ...query, lang, before: undefined })}
                    aria-current={query.lang === lang ? "true" : undefined}
                    className="flex min-h-11 items-center rounded-[9px] px-3 text-[14px] text-tx no-underline aria-[current=true]:bg-tint aria-[current=true]:font-semibold aria-[current=true]:text-pd"
                  >
                    {lang ? t(`langs.${lang}`) : t("langAll")}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </div>

        {mine.length > 0 && (
          <div className="mt-1 flex flex-col gap-3 px-5">
            {mine.map((item) => (
              <OwnUnpublishedCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {posts.length === 0 ? (
          <p className="px-5 py-10 text-center text-mu">{query.tag || query.lang ? t("emptyFilter") : t("empty")}</p>
        ) : (
          <div>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} viewer={viewer} linkToThread />
            ))}
          </div>
        )}

        <div className="flex justify-between px-5 pt-4">
          {query.before ? (
            <Link href={feedHref({ ...query, before: undefined })} className={buttonStyles.text}>
              {t("newest")}
            </Link>
          ) : (
            <span />
          )}
          {nextBefore && (
            <Link href={feedHref({ ...query, before: nextBefore })} className={buttonStyles.text}>
              {t("older")}
            </Link>
          )}
        </div>
      </main>
    </>
  );
}
