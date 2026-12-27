import { getTranslations } from "next-intl/server";
import { SectionPage } from "@/components/SectionPage";

export default async function SpacePage() {
  const t = await getTranslations("space");
  return <SectionPage title={t("title")} sub={t("sub")} />;
}
