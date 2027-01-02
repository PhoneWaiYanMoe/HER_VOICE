import Link from "next/link";
import { Fragment } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Headline } from "@/components/Headline";
import { Icon } from "@/components/Icon";
import { Page } from "@/components/Page";
import { Composer } from "@/components/space/Composer";
import { OwnUnpublishedCard, PostCard } from "@/components/space/PostCard";
import { ZigZagThread } from "@/components/Wave";
import { buttonStyles, chips, display } from "@/components/ui";
import { locales, type Locale } from "@/i18n/config";
import { feedQuerySchema, getFeed, type FeedQuery } from "@/lib/feed";
import { enter } from "@/lib/motion";
import { getMember } from "@/lib/session";
import { tags } from "@/lib/space";
import { dayBucket } from "@/lib/when";

const MORE_LINK = "inline-flex min-h-11 items-center text-[15px] font-semibold text-pd";

function feedHref(query: FeedQuery): string {
  const params = new URLSearchParams();
  if (query.tag) params.set("tag", query.tag);
  if (query.lang) params.set("lang", query.lang);
  if (query.before) params.set("before", query.before);
  const qs = params.toString();
  return qs ? `/space?${qs}` : "/space";
}

/**
 * SS-4, SS-5, SS-8: the SafeSpace feed (Figma screen 5). Voices alternate left
 * and right along one thread. Filters are links, so they work without JavaScript.
 */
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
  const now = new Date();
  // The opening sequence is for arriving on the page; a filter should answer at once.
  const voicesFrom = query.tag || query.lang || query.before ? 0 : 0.8;

  return (
    <Page bg="paper">
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto flex w-full max-w-[760px] flex-col gap-3 px-5 pb-8 wide:grid wide:max-w-[1200px] wide:grid-cols-[340px_minmax(0,1fr)] wide:gap-x-14 wide:px-10">
        {/* Wide screens: title, composer and filters stay in view beside the feed. */}
        <div className="contents wide:sticky wide:top-[76px] wide:flex wide:flex-col wide:gap-4 wide:self-start">
          <div className="pt-2.5">
            <h1
              className={`${display} text-[52px] wide:text-[62px] [&:lang(my)]:text-[36px] wide:[&:lang(my)]:text-[42px]`}
            >
              <Headline by="letter" total={0.6} rise={20}>
                {t("title")}
              </Headline>
            </h1>
            <p className="mt-1 text-[17px] text-mu">{t("sub")}</p>
          </div>

          <div {...enter({ delay: 0.2, scale: 0.85, fade: false, spring: true }, "mt-1")}>
            {member ? (
              <Composer trusted={member.trust === "trusted" || member.role !== "member"} />
            ) : (
              <div className="flex flex-col gap-4 rounded-[32px] bg-night p-5">
                <p className="text-[15px] leading-[1.45] text-on-deep-mu">{t("signInToPost")}</p>
                <Link href="/start" className={buttonStyles.white}>
                  {t("getStarted")}
                </Link>
              </div>
            )}
          </div>

          <nav
            aria-label={t("filterTopic")}
            className="-mx-5 mt-1 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] wide:mx-0 wide:flex-wrap wide:overflow-visible wide:px-0"
          >
            {[undefined, ...tags].map((tag) => (
              <Link
                key={tag ?? "all"}
                href={feedHref({ ...query, tag, before: undefined })}
                aria-current={query.tag === tag ? "true" : undefined}
                className={chips.mist}
              >
                {t(`tags.${tag ?? "all"}`)}
              </Link>
            ))}
          </nav>

          <div className="-mt-1 flex items-center gap-1 text-[13px] text-mu">
            {t("postsIn")} <span>{query.lang ? t(`langs.${query.lang}`) : t("langAll")}</span>
            <details className="relative ml-auto">
              <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold text-pd [&::-webkit-details-marker]:hidden">
                {t("change")}
              </summary>
              <ul className="absolute right-0 z-10 mt-1 flex w-52 flex-col rounded-[22px] bg-paper p-1.5 shadow-[0_10px_30px_rgba(43,18,69,.18)]">
                {[undefined, ...langOrder].map((lang) => (
                  <li key={lang ?? "all"}>
                    <Link
                      href={feedHref({ ...query, lang, before: undefined })}
                      aria-current={query.lang === lang ? "true" : undefined}
                      className="flex min-h-11 items-center rounded-[16px] px-3 text-[14px] text-tx no-underline aria-[current=true]:bg-lilac aria-[current=true]:font-semibold aria-[current=true]:text-pd"
                    >
                      {lang ? t(`langs.${lang}`) : t("langAll")}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>

        {/* Clipped at the column, so a voice coming in from the left never crosses the filters. */}
        <div className="contents wide:flex wide:min-w-0 wide:flex-col wide:gap-3 wide:overflow-x-clip wide:pt-3">
          {mine.map((item) => (
            <OwnUnpublishedCard key={item.id} item={item} />
          ))}

          {query.before && (
            <div
              role="status"
              className="mt-1 flex flex-wrap items-center justify-between gap-x-3 rounded-[22px] bg-mist px-4 py-1.5 text-[14px] text-tx-2"
            >
              <span className="flex items-center gap-2 py-2">
                <Icon name="clock" size={18} className="shrink-0 text-mu" />
                {t("olderNote")}
              </span>
              <Link href={feedHref({ ...query, before: undefined })} className={MORE_LINK}>
                {t("backToNewest")}
              </Link>
            </div>
          )}

          {posts.length === 0 ? (
            <p className="px-5 py-10 text-center text-mu">{query.tag || query.lang ? t("emptyFilter") : t("empty")}</p>
          ) : (
            <div className="relative -mx-5 mt-2 px-4 wide:mx-0 wide:px-0">
              <ZigZagThread className="mx-auto max-w-[520px]" />
              <div className="relative flex flex-col gap-[26px]">
                {posts.map((post, i) => {
                  // A divider starts each day group: Today, Yesterday, Earlier this week, Older.
                  const day = dayBucket(new Date(post.publishedAt ?? post.createdAt), now);
                  const previous = posts[i - 1];
                  const newDay =
                    !previous || dayBucket(new Date(previous.publishedAt ?? previous.createdAt), now) !== day;
                  return (
                    <Fragment key={post.id}>
                      {newDay && (
                        <h2 className="relative z-10 self-center rounded-full bg-mist px-4 py-1.5 text-[13px] font-semibold text-tx-2 shadow-[0_0_0_6px_var(--paper)]">
                          {t(`day.${day}`)}
                        </h2>
                      )}
                      <PostCard
                        post={post}
                        viewer={viewer}
                        linkToThread
                        side={i % 2 ? "right" : "left"}
                        delay={voicesFrom + Math.min(i, 2) * 0.45}
                      />
                    </Fragment>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-between pt-2">
            {query.before ? (
              <Link href={feedHref({ ...query, before: undefined })} className={MORE_LINK}>
                {t("newest")}
              </Link>
            ) : (
              <span />
            )}
            {nextBefore && (
              <Link href={feedHref({ ...query, before: nextBefore })} className={MORE_LINK}>
                {t("older")}
              </Link>
            )}
          </div>
        </div>
      </main>
    </Page>
  );
}
