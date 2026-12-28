import { getFormatter, getTranslations } from "next-intl/server";
import { moderate } from "@/app/actions/staff";
import { PageIntro } from "@/components/PageIntro";
import { StaffForm } from "@/components/staff/StaffForm";
import { buttonStyles } from "@/components/ui";
import { requireStaff } from "@/lib/staff";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** MOD-5: aliases suspended by a third strike or a severe violation. */
export default async function AliasesPage() {
  await requireStaff();
  const supabase = await createSupabaseServerClient();
  const [t, tq, format, { data }] = await Promise.all([
    getTranslations("staff.aliases"),
    getTranslations("staff.queue"),
    getFormatter(),
    supabase
      .from("profiles")
      .select("id, alias, strikes, suspended_at")
      .not("suspended_at", "is", null)
      .order("suspended_at", { ascending: false })
      .limit(200),
  ]);

  return (
    <>
      <PageIntro title={t("title")} sub={t("lead")} />
      {!data?.length ? (
        <p className="py-6 text-mu">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-bd">
          {data.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
              <b className="font-semibold">{p.alias}</b>
              <span className="text-[13px] text-mu">
                {tq("strikes", { count: p.strikes })} ·{" "}
                {t("since", { date: format.dateTime(new Date(p.suspended_at!), { dateStyle: "medium" }) })}
              </span>
              <StaffForm action={moderate} className="ml-auto">
                <input type="hidden" name="op" value="unsuspend" />
                <input type="hidden" name="memberId" value={p.id} />
                <button type="submit" className={buttonStyles.outline}>
                  {t("unsuspend")}
                </button>
              </StaffForm>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
