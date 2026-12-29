import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Icon } from "@/components/Icon";
import { stagger } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import { CLEAR_TRACES_SLUG, localized } from "@/lib/content";
import { getArticles } from "@/lib/library";

/** LRN-1: guides. The built-in "Clear your traces" guide (LRN-3) is pinned first. */
export default async function LearnPage() {
  const [t, tc, locale, articles] = await Promise.all([
    getTranslations("learn"),
    getTranslations("common"),
    getLocale() as Promise<Locale>,
    getArticles(),
  ]);

  return (
    <>
      <AppHeader title={t("title")} />
      <DemoBanner />
      <main className="mx-auto max-w-[760px] px-5 pt-1 pb-8">
        <p className="mb-4 text-mu">{t("sub")}</p>

        <Link
          href={`/learn/${CLEAR_TRACES_SLUG}`}
          className="group mb-3 flex animate-rise items-center gap-3 rounded-card bg-deep p-[22px] text-on-deep no-underline transition-[translate] duration-200 hover:-translate-y-1"
        >
          <span className="flex-1">
            <span className="block text-[13px] font-semibold text-on-deep-mu">{t("pinned")}</span>
            <span className="mt-1 block text-[24px] leading-[1.2] font-bold tracking-[-0.03em]">
              {t("traces.title")}
            </span>
            <span className="mt-1 block text-[13px] text-on-deep-mu">{t("minutes", { n: 4 })}</span>
          </span>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-on-deep text-deep transition-transform group-hover:scale-110">
            <Icon name="arrow" size={22} className="animate-nudge" />
          </span>
        </Link>

        {articles.length === 0 ? (
          <p className="mt-4 text-[14px] text-mu">{t("empty")}</p>
        ) : (
          <ul>
            {articles.map((article, i) => {
              const title = localized(article.title, locale);
              const category = localized(article.category, locale);
              return (
                <li key={article.id} className="animate-rise border-b border-bd last:border-b-0" style={stagger(i + 1)}>
                  <Link href={`/learn/${article.slug}`} className="flex items-center gap-3 py-5 text-tx no-underline">
                    <span className="flex-1">
                      {category.text && (
                        <span lang={category.lang} className="block text-[12px] text-mu">
                          {category.text}
                        </span>
                      )}
                      <span lang={title.lang} className="block text-[18px] font-semibold tracking-[-0.015em]">
                        {title.text}
                      </span>
                      <span className="block text-[12px] text-mu">
                        {t("minutes", { n: article.read_minutes })}
                        {title.fallback && ` · ${tc("notTranslated")}`}
                      </span>
                    </span>
                    <Icon name="chevron" size={16} className="text-mu" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}
