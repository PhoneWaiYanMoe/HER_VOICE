import { getTranslations } from "next-intl/server";

/** Site-wide "Demo" note under the header, on when NEXT_PUBLIC_DEMO_MODE=true (DEMO-3). */
export async function DemoBanner({ dark = false }: { dark?: boolean }) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") return null;
  const t = await getTranslations("common");
  return (
    <p
      role="note"
      className={`mx-auto w-full max-w-[760px] px-6 pb-2 text-[12px] wide:max-w-[1200px] wide:px-10 ${dark ? "text-on-deep-mu" : "text-mu"}`}
    >
      {t("demoBanner")}
    </p>
  );
}
