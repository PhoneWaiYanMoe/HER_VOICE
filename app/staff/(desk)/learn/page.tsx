import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/PageIntro";
import { Badge, buttonStyles } from "@/components/ui";
import { locales } from "@/i18n/config";
import type { Trilingual } from "@/lib/content";
import { requireStaff } from "@/lib/staff";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** LRN-1: Learn articles, drafts included (admin + 2FA). */
export default async function StaffLearnPage() {
  await requireStaff({ admin: true });
  const supabase = await createSupabaseServerClient();
  const [t, tc, { data }] = await Promise.all([
    getTranslations("staff.learn"),
    getTranslations("staff.content"),
    supabase
      .from("articles")
      .select("id, slug, title, body, published, read_minutes")
      .order("sort_order")
      .order("slug"),
  ]);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageIntro title={t("title")} sub={t("lead")} />
        <Link href="/staff/learn/new" className={`${buttonStyles.primary} mb-4 h-11 text-[14px]`}>
          {t("new")}
        </Link>
      </div>
      {!data?.length ? (
        <p className="py-6 text-mu">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-bd">
          {data.map((a) => {
            const title = a.title as Trilingual;
            const missing = locales.filter((l) => !title[l] || !(a.body as Trilingual)[l]);
            return (
              <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                <Link href={`/staff/learn/${a.id}`} className="font-semibold text-tx">
                  {title.en}
                </Link>
                <span className="text-[13px] text-mu">/learn/{a.slug}</span>
                {!a.published && <Badge>{tc("draft")}</Badge>}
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
