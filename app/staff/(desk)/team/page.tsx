import { getTranslations } from "next-intl/server";
import { addStaff, setRole } from "@/app/actions/staff";
import { PageIntro } from "@/components/PageIntro";
import { StaffForm } from "@/components/staff/StaffForm";
import { Badge, buttonStyles } from "@/components/ui";
import { requireStaff } from "@/lib/staff";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Staff accounts and roles (admin + 2FA). Role changes go through admin_set_role(), which is audited. */
export default async function TeamPage() {
  const me = await requireStaff({ admin: true });
  const supabase = await createSupabaseServerClient();
  const [t, tr, { data: staff }] = await Promise.all([
    getTranslations("staff.team"),
    getTranslations("staff.roles"),
    supabase.from("profiles").select("id, alias, role").in("role", ["moderator", "admin"]).order("role"),
  ]);

  // Staff emails live only in Supabase Auth. Read them server-side for this
  // admin-only page; members have no email at all.
  const admin = createSupabaseAdminClient();
  const emails = new Map(
    await Promise.all(
      (staff ?? []).map(
        async (s) => [s.id, (await admin.auth.admin.getUserById(s.id)).data.user?.email ?? ""] as const,
      ),
    ),
  );

  return (
    <>
      <PageIntro title={t("title")} sub={t("lead")} />
      <ul className="divide-y divide-bd">
        {(staff ?? []).map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 py-3">
            <b className="font-semibold">{emails.get(s.id)}</b>
            <Badge tone="chip">{tr(s.role)}</Badge>
            {s.id === me.id ? (
              <span className="text-[13px] text-mu">({t("you")})</span>
            ) : (
              <StaffForm action={setRole} className="ml-auto flex flex-wrap gap-2">
                <input type="hidden" name="profileId" value={s.id} />
                {s.role !== "moderator" && (
                  <button type="submit" name="role" value="moderator" className={buttonStyles.outline}>
                    {t("makeModerator")}
                  </button>
                )}
                {s.role !== "admin" && (
                  <button type="submit" name="role" value="admin" className={buttonStyles.outline}>
                    {t("makeAdmin")}
                  </button>
                )}
                <button type="submit" name="role" value="member" className={`${buttonStyles.outline} text-al`}>
                  {t("removeAccess")}
                </button>
              </StaffForm>
            )}
          </li>
        ))}
      </ul>

      <section aria-labelledby="add" className="mt-6 max-w-[560px] rounded-panel bg-sf p-5">
        <h2 id="add" className="text-[16px] font-semibold">
          {t("add")}
        </h2>
        <p className="mt-1 mb-3 text-[13px] text-mu">{t("addLead")}</p>
        <StaffForm action={addStaff} className="flex flex-wrap items-end gap-3" secretLabel={t("created")}>
          <div className="flex min-w-[220px] flex-1 flex-col gap-1">
            <label htmlFor="staff-email" className="text-[14px] font-semibold">
              {t("email")}
            </label>
            <input
              id="staff-email"
              name="email"
              type="email"
              required
              autoComplete="off"
              className="h-11 rounded-btn border border-bd-strong bg-bg px-3"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="staff-role" className="text-[14px] font-semibold">
              {t("role")}
            </label>
            <select id="staff-role" name="role" className="h-11 rounded-btn border border-bd-strong bg-bg px-3">
              <option value="moderator">{tr("moderator")}</option>
              <option value="admin">{tr("admin")}</option>
            </select>
          </div>
          <button type="submit" className={`${buttonStyles.primary} h-11 text-[14px]`}>
            {t("create")}
          </button>
        </StaffForm>
      </section>
    </>
  );
}
