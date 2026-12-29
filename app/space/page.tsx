import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Composer } from "@/components/space/Composer";
import { OwnUnpublishedCard, PostCard } from "@/components/space/PostCard";
import { buttonStyles, chipStyle } from "@/components/ui";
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
      <AppHeader title={t("title")} />
      <DemoBanner />
      <main className="mx-auto flex max-w-[760px] flex-col gap-3 px-4 pb-28">
        <nav aria-label={t("filterTopic")} className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
          {[undefined, ...tags].map((tag) => (
            <Link
              key={tag ?? "all"}
              href={feedHref({ ...query, tag, before: undefined })}
              aria-current={query.tag === tag ? "true" : undefined}
              className={chipStyle}
            >
              {t(`tags.${tag ?? "all"}`)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 px-1.5 text-[13px] text-mu">
          {t("postsIn")} <span className="text-tx">{query.lang ? t(`langs.${query.lang}`) : t("langAll")}</span>
          <details className="relative ml-auto">
            <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold text-pd [&::-webkit-details-marker]:hidden">
              {t("change")}
            </summary>
            <ul className="absolute right-0 z-10 mt-1 flex w-52 flex-col rounded-[18px] border border-bd bg-bg p-1 shadow-lg">
              {[undefined, ...langOrder].map((lang) => (
                <li key={lang ?? "all"}>
                  <Link
                    href={feedHref({ ...query, lang, before: undefined })}
                    aria-current={query.lang === lang ? "true" : undefined}
                    className="flex min-h-11 items-center rounded-[14px] px-3 text-[14px] text-tx no-underline aria-[current=true]:bg-tint aria-[current=true]:font-semibold aria-[current=true]:text-pd"
                  >
                    {lang ? t(`langs.${lang}`) : t("langAll")}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </div>

        {member ? (
          <Composer trusted={member.trust === "trusted" || member.role !== "member"} />
        ) : (
          <div className="flex flex-col gap-3 rounded-card bg-sf p-5">
            <p className="text-[15px] text-tx-2">{t("signInToPost")}</p>
            <Link href="/start" className={buttonStyles.primary}>
              {t("getStarted")}
            </Link>
          </div>
        )}

        {mine.map((item) => (
          <OwnUnpublishedCard key={item.id} item={item} />
        ))}

        {posts.length === 0 ? (
          <p className="px-5 py-10 text-center text-mu">{query.tag || query.lang ? t("emptyFilter") : t("empty")}</p>
        ) : (
          posts.map((post, i) => (
            <PostCard
              key={post.id}
              post={post}
              viewer={viewer}
              linkToThread
              tone={i % 2 ? "deep" : "tint"}
              index={i + mine.length}
            />
          ))
        )}

        <div className="flex justify-between px-1.5 pt-1">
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
