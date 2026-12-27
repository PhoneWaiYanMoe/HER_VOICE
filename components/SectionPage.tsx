import { getTranslations } from "next-intl/server";
import { AppHeader } from "./AppHeader";
import { DemoBanner } from "./DemoBanner";
import { PageIntro } from "./PageIntro";

/** Shell for sections still being built (filled in Days 2–4). */
export async function SectionPage({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children?: React.ReactNode;
}) {
  const t = await getTranslations("common");
  return (
    <>
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto max-w-[760px] px-5 pt-6 pb-8">
        <PageIntro title={title} sub={sub} />
        {children ?? <p className="rounded-panel bg-sf p-5 text-mu">{t("comingSoon")}</p>}
      </main>
    </>
  );
}
