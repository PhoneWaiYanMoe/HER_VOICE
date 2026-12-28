import { getFormatter, getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/PageIntro";
import { requireStaff } from "@/lib/staff";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const KNOWN = new Set([
  "approve",
  "reject",
  "remove_strike",
  "hide",
  "restore",
  "keep_private",
  "escalate",
  "strike",
  "suspend",
  "unsuspend",
  "appeal_overturn",
  "appeal_uphold",
  "set_role",
  "insert",
  "update",
  "delete",
  "system_purge",
]);

/** MOD-8: read-only audit log (admin + 2FA; RLS enforces the same). */
export default async function AuditPage() {
  await requireStaff({ admin: true });
  const supabase = await createSupabaseServerClient();
  const [t, ts, format, { data: rows }] = await Promise.all([
    getTranslations("staff.audit"),
    getTranslations("space.rejectReasons"),
    getFormatter(),
    supabase
      .from("audit_log")
      .select("id, staff_id, action, target_type, target_id, reason, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  const admin = createSupabaseAdminClient();
  const staffIds = [...new Set((rows ?? []).map((r) => r.staff_id).filter((x): x is string => !!x))];
  const emails = new Map(
    await Promise.all(
      staffIds.map(async (id) => [id, (await admin.auth.admin.getUserById(id)).data.user?.email ?? ""] as const),
    ),
  );

  return (
    <>
      <PageIntro title={t("title")} sub={t("lead")} />
      {!rows?.length ? (
        <p className="py-6 text-mu">{t("empty")}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-bd-strong text-[12px] text-mu">
              <tr>
                <th className="py-2 pr-4 font-semibold">{t("when")}</th>
                <th className="py-2 pr-4 font-semibold">{t("who")}</th>
                <th className="py-2 pr-4 font-semibold">{t("action")}</th>
                <th className="py-2 pr-4 font-semibold">{t("target")}</th>
                <th className="py-2 font-semibold">{t("reason")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bd">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="py-2 pr-4 whitespace-nowrap text-mu">
                    {format.dateTime(new Date(r.created_at), { dateStyle: "short", timeStyle: "short" })}
                  </td>
                  <td className="py-2 pr-4">
                    {r.action === "system_purge"
                      ? t("system")
                      : (r.staff_id && emails.get(r.staff_id)) || t("formerStaff")}
                  </td>
                  <td className="py-2 pr-4 font-semibold">
                    {KNOWN.has(r.action) ? t(`actions.${r.action}` as "actions.approve") : r.action}
                  </td>
                  <td className="py-2 pr-4 font-mono text-[12px] text-mu">
                    {r.target_type}:{r.target_id.slice(0, 8)}
                  </td>
                  <td className="py-2 text-mu">
                    {r.reason && ts.has(r.reason as "spam") ? ts(r.reason as "spam") : r.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
