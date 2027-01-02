import Link from "next/link";
import { getTranslations } from "next-intl/server";

/** INFO-4: info pages are linked from the footer, not the main navigation. */
export async function InfoFooter() {
  const [t, tc] = await Promise.all([getTranslations("home"), getTranslations("common")]);
  return (
    <nav aria-label={tc("footer")} className="flex flex-wrap gap-x-[22px] gap-y-1 text-[13px] font-semibold">
      <Link href="/about" className="flex min-h-11 items-center text-pd">
        {t("about")}
      </Link>
      <Link href="/privacy" className="flex min-h-11 items-center text-pd">
        {t("privacy")}
      </Link>
      <Link href="/guidelines" className="flex min-h-11 items-center text-pd">
        {t("guidelines")}
      </Link>
    </nav>
  );
}
