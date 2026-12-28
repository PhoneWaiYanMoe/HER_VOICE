import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Icon } from "@/components/Icon";
import { PageIntro } from "@/components/PageIntro";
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
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto max-w-[760px] px-5 pt-6 pb-8">
        <PageIntro title={t("title")} sub={t("sub")} />

        <Link
          href={`/learn/${CLEAR_TRACES_SLUG}`}
          className="mb-2 flex items-center gap-3 rounded-panel bg-tint p-5 text-tx no-underline"
        >
          <span className="flex-1">
            <span className="block text-[12px] font-semibold text-pd">{t("pinned")}</span>
            <span className="block text-[17px] font-semibold tracking-[-0.01em]">{t("traces.title")}</span>
            <span className="block text-[12px] text-mu">{t("minutes", { n: 4 })}</span>
          </span>
          <Icon name="chevron" size={16} className="text-mu" />
        </Link>

        {articles.length === 0 ? (
          <p className="mt-4 text-[14px] text-mu">{t("empty")}</p>
        ) : (
          <ul>
            {articles.map((article) => {
              const title = localized(article.title, locale);
              const category = localized(article.category, locale);
              return (
                <li key={article.id} className="border-b border-bd last:border-b-0">
                  <Link href={`/learn/${article.slug}`} className="flex items-center gap-3 py-5 text-tx no-underline">
                    <span className="flex-1">
                      {category.text && (
                        <span lang={category.lang} className="block text-[12px] text-mu">
                          {category.text}
                        </span>
                      )}
                      <span lang={title.lang} className="block text-[17px] font-semibold tracking-[-0.01em]">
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
