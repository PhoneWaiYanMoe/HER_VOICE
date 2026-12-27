import { getTranslations } from "next-intl/server";
import { SectionPage } from "@/components/SectionPage";

export default async function AboutPage() {
  const t = await getTranslations("home");
  return <SectionPage title={t("about")} />;
}
