import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/PageIntro";
import { Badge, buttonStyles } from "@/components/ui";
import { locales } from "@/i18n/config";
import type { Trilingual } from "@/lib/content";
import { requireStaff } from "@/lib/staff";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** HUB-5: Support Hub entries, drafts included (admin + 2FA). */
export default async function StaffHubPage() {
  await requireStaff({ admin: true });
  const supabase = await createSupabaseServerClient();
  const [t, tc, tv, { data }] = await Promise.all([
    getTranslations("staff.hub"),
    getTranslations("staff.content"),
    getTranslations("verification"),
    supabase
      .from("organizations")
      .select("id, name, city, verification, published, description, last_checked")
      .order("sort_order")
      .order("name"),
  ]);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageIntro title={t("title")} sub={t("lead")} />
        <Link href="/staff/hub/new" className={`${buttonStyles.primary} mb-4 h-11 text-[14px]`}>
          {t("new")}
        </Link>
      </div>
      {!data?.length ? (
        <p className="py-6 text-mu">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-bd">
          {data.map((o) => {
            const missing = locales.filter((l) => !(o.description as Trilingual)[l]);
            return (
              <li key={o.id} className="flex flex-wrap items-center gap-3 py-3">
                <Link href={`/staff/hub/${o.id}`} className="font-semibold text-tx">
                  {o.name}
                </Link>
                <span className="text-[13px] text-mu">{o.city}</span>
                <Badge tone={o.verification === "verified" ? "chip" : "outline"}>{tv(o.verification)}</Badge>
                {!o.published && <Badge>{tc("draft")}</Badge>}
                {missing.length > 0 && (
                  <span className="text-[12px] text-mu">
                    {tc("missing", { langs: missing.join(", ").toUpperCase() })}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
