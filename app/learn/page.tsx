import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { z } from "zod";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Headline } from "@/components/Headline";
import { Icon } from "@/components/Icon";
import { Page } from "@/components/Page";
import { WaveBand, WaveLine, type Band } from "@/components/Wave";
import { buttonStyles, chips, display, heading, stagger } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import { CLEAR_TRACES_SLUG, localized } from "@/lib/content";
import {
  ARTICLE_PAGE,
  ARTICLE_SHOW_MAX,
  getArticleCategories,
  getArticleList,
  getFeaturedArticles,
} from "@/lib/library";
import { enter, PUSH } from "@/lib/motion";
import { showParam } from "@/lib/paging";

/** Guides after the pinned one rotate through these bands (Figma screen 9). */
const ROTATION = ["deep", "night", "lilac"] as const satisfies readonly Band[];

const ON = {
  violet: { meta: "text-white", title: "text-white", open: "bg-white text-pd" },
  deep: { meta: "text-on-deep-mu", title: "text-white", open: "bg-violet text-white" },
  night: { meta: "text-on-deep-mu", title: "text-white", open: "bg-violet text-white" },
  lilac: { meta: "text-pd", title: "text-tx", open: "bg-white text-pd" },
} as const;

function Guide({
  href,
  band,
  category,
  title,
  minutes,
  index,
  big = false,
  className = "",
  lang,
  children,
}: {
  href: string;
  band: keyof typeof ON;
  category?: string;
  title: string;
  minutes: string;
  /** Position on the page: each band rises just after the one above it. */
  index: number;
  big?: boolean;
  className?: string;
  lang?: string;
  children?: React.ReactNode;
}) {
  const on = ON[band];
  const delay = 0.25 + index * 0.15;
  return (
    <li {...enter({ delay, y: 420, move: 1, fade: false }, className)}>
      <WaveBand band={band} amp={20} flow={index % 2 ? "right" : "left"}>
        <Link
          href={href}
          transitionTypes={PUSH}
          className={`group mx-auto flex max-w-[760px] items-start gap-4 px-6 pt-[78px] no-underline wide:max-w-[1200px] wide:items-center wide:px-10 ${
            // The next band overlaps the last 80 px, so leave room under the text.
            big ? "min-h-[330px] pb-[104px]" : "min-h-[250px] pb-[104px] wide:min-h-0 wide:pb-[120px]"
          }`}
        >
          {/* Wide screens: topic and reading time in a column of their own, before the title. */}
          <span className="min-w-0 flex-1 wide:grid wide:grid-cols-[200px_minmax(0,1fr)] wide:gap-x-8">
            {category && (
              <span lang={lang} className={`block text-[13px] font-semibold wide:self-end wide:text-[15px] ${on.meta}`}>
                {category}
              </span>
            )}
            <span
              lang={lang}
              className={`${display} mt-0.5 block wide:col-start-2 wide:row-span-2 wide:row-start-1 wide:mt-0 wide:self-center ${on.title} ${
                big
                  ? "max-w-[300px] text-[50px] wide:max-w-none wide:text-[84px] [&:lang(my)]:text-[34px] wide:[&:lang(my)]:text-[50px]"
                  : "text-[34px] wide:text-[48px] [&:lang(my)]:text-[26px] wide:[&:lang(my)]:text-[34px]"
              }`}
            >
              {title}
            </span>
            <span className={`mt-1.5 block text-[13px] wide:mt-1 wide:self-start ${on.meta}`}>{minutes}</span>
          </span>
          <span
            {...enter(
              { delay: delay + 0.6, lag: 0.6, scale: 0, move: 0.6, fade: false, spring: true },
              "mt-5 shrink-0 wide:mt-0",
            )}
          >
            <span
              className={`grid size-12 place-items-center rounded-full transition-transform duration-200 group-hover:scale-110 wide:size-16 ${on.open}`}
            >
              <Icon name="arrow" size={22} />
            </span>
          </span>
        </Link>
        {children}
      </WaveBand>
    </li>
  );
}

function learnHref({ q, cat, show }: { q?: string; cat?: string; show?: number }) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (cat) params.set("cat", cat);
  if (show && show > ARTICLE_PAGE) params.set("show", String(show));
  const qs = params.toString();
  return `/learn${qs ? `?${qs}` : ""}#all`;
}

const querySchema = z.object({
  q: z.string().max(100).catch("").default(""),
  cat: z.string().max(80).optional().catch(undefined),
  show: showParam(ARTICLE_PAGE, ARTICLE_SHOW_MAX),
});

/**
 * LRN-1: guides as bands of colour. The built-in "Clear your traces" guide
 * (LRN-3) is pinned first, then the first ARTICLE_BANDS guides in the admin's
 * order. Every other guide is in "All guides" below: searchable, filtered by
 * category and paged with "More guides", so the page stays short however many
 * guides there are. Links and a GET form, so it works without JavaScript.
 */
export default async function LearnPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = querySchema.parse(await searchParams);
  const [t, tc, locale, categories] = await Promise.all([
    getTranslations("learn"),
    getTranslations("common"),
    getLocale() as Promise<Locale>,
    getArticleCategories(),
  ]);
  // Only categories that exist; anything else in the URL is ignored.
  const cat = categories.some((c) => c.en === raw.cat) ? raw.cat : undefined;
  const filtered = Boolean(cat || raw.q.trim());
  const [featured, list] = await Promise.all([
    filtered ? Promise.resolve([]) : getFeaturedArticles(),
    getArticleList({ q: raw.q, cat, show: raw.show }),
  ]);
  const more = list.total > list.articles.length;
  const showList = filtered || list.total > 0;

  return (
    <Page bg="mist">
      <AppHeader />
      <DemoBanner />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-[760px] px-5 pt-1.5 wide:max-w-[1200px] wide:px-10">
          <h1
            className={`${display} text-[64px] wide:text-[96px] [&:lang(my)]:text-[40px] wide:[&:lang(my)]:text-[58px]`}
          >
            <Headline by="letter" total={0.7} rise={30}>
              {t("title")}
            </Headline>
          </h1>
          <p className="mt-2 text-[17px] text-mu">{t("sub")}</p>
        </div>

        <ol className="mt-2">
          <Guide
            href={`/learn/${CLEAR_TRACES_SLUG}`}
            band="violet"
            category={t("pinned")}
            title={t("traces.title")}
            minutes={t("minutes", { n: 4 })}
            index={0}
            big
          >
            {/* From the bottom, so a taller title (Burmese) never runs into it. */}
            <div className="absolute inset-x-0 bottom-[52px] animate-trace">
              <WaveLine amp={16} flow="still" />
            </div>
          </Guide>
          {featured.map((article, i) => {
            const title = localized(article.title, locale);
            const category = localized(article.category, locale);
            const minutes = t("minutes", { n: article.read_minutes });
            return (
              <Guide
                key={article.id}
                href={`/learn/${article.slug}`}
                band={ROTATION[i % ROTATION.length]}
                category={category.text}
                title={title.text}
                lang={title.lang}
                index={i + 1}
                minutes={title.fallback ? `${minutes} · ${tc("notTranslated")}` : minutes}
                className={i === 0 ? "-mt-16" : "-mt-20"}
              />
            );
          })}
        </ol>

        <WaveBand band="mist" amp={12} className="-mt-[88px] flex-1">
          <div className="mx-auto w-full max-w-[760px] px-5 pt-[66px] pb-10 wide:max-w-[1200px] wide:px-10">
            {showList && (
              <section id="all" aria-labelledby="all-title" className="scroll-mt-24">
                <div className="wide:flex wide:items-center wide:justify-between wide:gap-12">
                  <h2
                    id="all-title"
                    className={`${heading} px-1 text-[30px] wide:px-0 wide:text-[44px] [&:lang(my)]:text-[24px] wide:[&:lang(my)]:text-[32px]`}
                  >
                    {t("allTitle")}
                  </h2>

                  <form action="/learn#all" role="search" className="mt-4 wide:mt-0 wide:w-1/2">
                    <label className="flex h-14 items-center gap-3 rounded-full border-[1.5px] border-transparent bg-paper px-5 transition-colors focus-within:border-p">
                      <Icon name="search" size={22} className="shrink-0 text-mu" />
                      <span className="sr-only">{t("searchLabel")}</span>
                      <input
                        type="search"
                        name="q"
                        defaultValue={raw.q}
                        maxLength={100}
                        placeholder={t("searchPlaceholder")}
                        className="min-w-0 flex-1 bg-transparent text-[16px] text-tx outline-none placeholder:text-mu"
                      />
                      {cat && <input type="hidden" name="cat" value={cat} />}
                      <button type="submit" className="sr-only">
                        {t("search")}
                      </button>
                    </label>
                  </form>
                </div>

                {categories.length > 1 && (
                  <nav
                    aria-label={t("filterLabel")}
                    className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] wide:mx-0 wide:flex-wrap wide:overflow-visible wide:px-0"
                  >
                    {[undefined, ...categories].map((c) => {
                      const label = c ? localized(c, locale) : null;
                      return (
                        <Link
                          key={c?.en ?? "all"}
                          href={learnHref({ q: raw.q, cat: c?.en })}
                          aria-current={cat === c?.en ? "true" : undefined}
                          lang={label?.lang}
                          className={chips.paper}
                        >
                          {label ? label.text : t("all")}
                        </Link>
                      );
                    })}
                  </nav>
                )}

                <div className="mt-1 flex min-h-11 items-center justify-between px-1 text-[13px] text-mu" role="status">
                  {filtered && <span>{t("results", { count: list.total })}</span>}
                  {filtered && (
                    <Link href="/learn" className="inline-flex min-h-11 items-center font-semibold text-pd">
                      {t("clear")}
                    </Link>
                  )}
                </div>

                {list.articles.length === 0 ? (
                  <p className="rounded-[26px] bg-paper p-5 text-[15px] text-tx-2">{t("noMatch")}</p>
                ) : (
                  <ul className="overflow-hidden rounded-[26px] bg-paper wide:grid wide:grid-cols-2 wide:gap-3 wide:rounded-none wide:bg-transparent">
                    {list.articles.map((article, i) => {
                      const title = localized(article.title, locale);
                      const category = localized(article.category, locale);
                      return (
                        <li
                          key={article.id}
                          // "More guides" jumps here: the first newly shown guide.
                          id={`g-${i}`}
                          className="scroll-mt-24 animate-rise border-b border-mist last:border-b-0 wide:rounded-[26px] wide:border-b-0 wide:bg-paper"
                          style={stagger(i % ARTICLE_PAGE)}
                        >
                          <Link
                            href={`/learn/${article.slug}`}
                            className="group flex min-h-[76px] items-center gap-3 px-[18px] py-3.5 text-tx no-underline"
                          >
                            <span className="min-w-0 flex-1">
                              {category.text && (
                                <span lang={category.lang} className="block text-[12px] font-semibold text-pd">
                                  {category.text}
                                </span>
                              )}
                              <span
                                lang={title.lang}
                                className={`${heading} block text-[20px] [&:lang(my)]:text-[17px]`}
                              >
                                {title.text}
                              </span>
                              <span className="mt-0.5 block text-[12px] text-mu">
                                {t("minutes", { n: article.read_minutes })}
                                {title.fallback && ` · ${tc("notTranslated")}`}
                              </span>
                            </span>
                            <Icon
                              name="chevron"
                              size={18}
                              className="shrink-0 text-mu transition-transform group-hover:translate-x-1"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {more && (
                  <div className="mt-5 flex flex-col items-center gap-2 text-center">
                    <p className="text-[13px] text-mu">
                      {t("showing", { shown: list.articles.length, total: list.total })}
                    </p>
                    <Link
                      href={learnHref({ q: raw.q, cat, show: raw.show + ARTICLE_PAGE }).replace(
                        "#all",
                        `#g-${list.articles.length}`,
                      )}
                      className={`${buttonStyles.paper} w-full max-w-[320px]`}
                    >
                      {t("more")}
                    </Link>
                  </div>
                )}
              </section>
            )}
            {!more && !filtered && <p className={`px-1 text-[13px] text-mu ${showList ? "mt-6" : ""}`}>{t("empty")}</p>}
          </div>
        </WaveBand>
      </main>
    </Page>
  );
}
