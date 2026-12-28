import { getTranslations } from "next-intl/server";
import { InfoPage } from "@/components/InfoPage";

export default async function AboutPage() {
  const t = await getTranslations("home");
  return (
    <InfoPage namespace="about" title={t("about")} sections={["problem", "who", "what", "impact", "model", "team"]} />
  );
}
