import { getTranslations } from "next-intl/server";
import { AppHeader } from "./AppHeader";
import { DemoBanner } from "./DemoBanner";
import { InfoFooter } from "./InfoFooter";
import { PageIntro } from "./PageIntro";
import { Prose } from "./Prose";

/** INFO-1…3: a plain page of titled sections, all text from messages/*.json. */
export async function InfoPage({
  namespace,
  title,
  sections,
}: {
  namespace: "about" | "privacy" | "guidelines";
  title: string;
  sections: string[];
}) {
  const t = await getTranslations(namespace);
  return (
    <>
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto max-w-[680px] px-5 pt-6 pb-8">
        <PageIntro title={title} sub={t("sub")} />
        <div className="mt-2 flex flex-col gap-7">
          {sections.map((key) => (
            <section key={key} aria-labelledby={`info-${key}`}>
              <h2 id={`info-${key}`} className="mb-2 text-[17px] font-semibold tracking-[-0.01em]">
                {t(`${key}.title`)}
              </h2>
              <Prose body={t(`${key}.body`)} headingLevel={3} />
            </section>
          ))}
        </div>
        <div className="mt-8 border-t border-bd pt-3">
          <InfoFooter />
        </div>
      </main>
    </>
  );
}
