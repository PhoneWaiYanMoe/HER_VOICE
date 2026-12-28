import { getTranslations } from "next-intl/server";
import { InfoPage } from "@/components/InfoPage";

export default async function GuidelinesPage() {
  const t = await getTranslations("home");
  return (
    <InfoPage
      namespace="guidelines"
      title={t("guidelines")}
      sections={["rules", "review", "strikes", "appeals", "danger"]}
    />
  );
}
