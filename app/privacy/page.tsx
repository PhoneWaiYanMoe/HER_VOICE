import { getTranslations } from "next-intl/server";
import { InfoPage } from "@/components/InfoPage";

export default async function PrivacyPage() {
  const t = await getTranslations("home");
  return (
    <InfoPage
      namespace="privacy"
      title={t("privacy")}
      sections={["stored", "never", "device", "retention", "moderation", "limits", "law"]}
    />
  );
}
