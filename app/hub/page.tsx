import { getTranslations } from "next-intl/server";
import { SectionPage } from "@/components/SectionPage";

export default async function HubPage() {
  const t = await getTranslations("hub");
  return <SectionPage title={t("title")} sub={t("sub")} />;
}
