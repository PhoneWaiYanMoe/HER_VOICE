import { getTranslations } from "next-intl/server";

/** Site-wide "Demo" banner, on when NEXT_PUBLIC_DEMO_MODE=true (DEMO-3). */
export async function DemoBanner() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") return null;
  const t = await getTranslations("common");
  return (
    <div role="note" className="bg-sf px-5 py-[7px] text-xs text-mu">
      {t("demoBanner")}
    </div>
  );
}
