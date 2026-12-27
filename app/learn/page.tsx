import { getTranslations } from "next-intl/server";
import { SectionPage } from "@/components/SectionPage";

export default async function LearnPage() {
  const t = await getTranslations("learn");
  return <SectionPage title={t("title")} sub={t("sub")} />;
}
