import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { RestoreForm } from "@/components/identity/RestoreForm";
import { getMember } from "@/lib/session";

export default async function RestorePage() {
  if (await getMember()) redirect("/");
  const t = await getTranslations("identity");
  return (
    <div data-no-main-nav className="flex min-h-dvh flex-col">
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto flex w-full max-w-[520px] flex-1 flex-col px-6 pt-3 pb-7">
        <h1 className="mt-2 text-[38px] leading-[1.08] font-bold tracking-[-0.04em]">{t("restoreTitle")}</h1>
        <p className="mt-3 mb-6 text-[17px] text-mu">{t("restoreLead")}</p>
        <RestoreForm />
      </main>
    </div>
  );
}
