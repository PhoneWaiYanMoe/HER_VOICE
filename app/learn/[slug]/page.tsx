import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Icon } from "@/components/Icon";
import { Prose } from "@/components/Prose";
import { SaveButton } from "@/components/SaveButton";
import type { Locale } from "@/i18n/config";
import { CLEAR_TRACES_SLUG, localized } from "@/lib/content";
import { getArticle, getSavedKeys } from "@/lib/library";
import { getMember } from "@/lib/session";

/** LRN-1…3: one guide. Text falls back to English with a "Not yet translated" note. */
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [t, tc, locale] = await Promise.all([
    getTranslations("learn"),
    getTranslations("common"),
    getLocale() as Promise<Locale>,
  ]);

  let view: {
    category: string;
    title: string;
    body: string;
    minutes: number;
    lang: Locale;
    fallback: boolean;
    save?: React.ReactNode;
  };

  if (slug === CLEAR_TRACES_SLUG) {
    view = {
      category: t("traces.category"),
      title: t("traces.title"),
      body: t("traces.body"),
      minutes: 4,
      lang: locale,
      fallback: false,
    };
  } else {
    const article = await getArticle(slug);
    if (!article) notFound();
    const member = await getMember();
    const saved = (await getSavedKeys(member?.id)).has(`article:${article.id}`);
    const title = localized(article.title, locale);
    const body = localized(article.body, locale);
    view = {
      category: localized(article.category, locale).text,
      title: title.text,
      body: body.text,
      minutes: article.read_minutes,
      lang: body.lang,
      fallback: body.fallback || title.fallback,
      save: (
        <SaveButton
          type="article"
          id={article.id}
          saved={saved}
          signedIn={Boolean(member)}
          label={saved ? t("saved") : t("save")}
          wide={saved ? t("saved") : t("save")}
        />
      ),
    };
  }

  return (
    <>
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto max-w-[680px] px-5 pt-4 pb-10">
        <Link
          href="/learn"
          className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-[13px] font-semibold text-pd"
        >
          <Icon name="back" size={16} />
          {t("back")}
        </Link>
        <article lang={view.lang}>
          <p className="text-[12px] font-semibold text-pd">{view.category}</p>
          <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-[-0.025em]">{view.title}</h1>
          <p className="mt-1 mb-5 text-[13px] text-mu">
            {t("minutes", { n: view.minutes })}
            {view.fallback && <span lang={locale}> · {tc("notTranslated")}</span>}
          </p>
          <Prose body={view.body} />
        </article>
        {view.save && <div className="mt-6">{view.save}</div>}
      </main>
    </>
  );
}
