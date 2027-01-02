import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Headline } from "@/components/Headline";
import { Icon } from "@/components/Icon";
import { Page } from "@/components/Page";
import { Prose } from "@/components/Prose";
import { SaveButton } from "@/components/SaveButton";
import { WaveBand } from "@/components/Wave";
import { display } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import { CLEAR_TRACES_SLUG, localized } from "@/lib/content";
import { getArticle, getSavedKeys } from "@/lib/library";
import { getMember } from "@/lib/session";

/**
 * LRN-1…3: one guide (Figma screen 10): a violet head, then the text on a
 * white wave. Text falls back to English with a "Not yet translated" note.
 */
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
    <Page bg="paper">
      <div className="bg-violet text-white">
        <AppHeader dark />
        <DemoBanner dark />
        <div className="mx-auto max-w-[680px] px-6 pb-[70px]">
          <Link
            href="/learn"
            className="-ml-1.5 inline-flex min-h-11 items-center gap-1 text-[14px] font-semibold text-white"
          >
            <Icon name="back" size={18} />
            {t("back")}
          </Link>
          <div lang={view.lang}>
            <p className="mt-1.5 text-[13px] font-semibold">{view.category}</p>
            <h1
              className={`${display} mt-0.5 max-w-[320px] text-[54px] wide:max-w-none wide:text-[76px] [&:lang(my)]:text-[36px] wide:[&:lang(my)]:text-[48px]`}
            >
              <Headline blur={8}>{view.title}</Headline>
            </h1>
          </div>
          <p className="mt-2 text-[13px]">
            {t("minutes", { n: view.minutes })}
            {view.fallback && <> · {tc("notTranslated")}</>}
          </p>
        </div>
      </div>
      <WaveBand band="paper" amp={12} seconds={4} className="-mt-[46px] flex-1">
        <main className="mx-auto max-w-[680px] px-6 pt-[72px] pb-10">
          <article lang={view.lang}>
            <Prose body={view.body} variant="guide" />
          </article>
          {view.save && <div className="mt-8">{view.save}</div>}
        </main>
      </WaveBand>
    </Page>
  );
}
