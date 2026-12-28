import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { PageIntro } from "@/components/PageIntro";
import { RestoreForm } from "@/components/identity/RestoreForm";
import { getMember } from "@/lib/session";

export default async function RestorePage() {
  if (await getMember()) redirect("/space");
  const t = await getTranslations("identity");
  return (
    <>
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto max-w-[560px] px-5 pt-6 pb-8">
        <PageIntro title={t("restoreTitle")} sub={t("restoreLead")} />
        <RestoreForm />
      </main>
    </>
  );
}
