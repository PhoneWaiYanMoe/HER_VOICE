import { getTranslations } from "next-intl/server";
import { staffSignOut } from "@/app/actions/staff";
import { StaffNav } from "@/components/staff/StaffNav";
import { Badge } from "@/components/ui";
import { getStaffCounts, requireStaff } from "@/lib/staff";

/**
 * Staff desk shell. Every page below calls requireStaff() itself as
 * well, because a layout is not re-run on every navigation.
 */
export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const [t, counts] = await Promise.all([getTranslations("staff"), getStaffCounts()]);

  // Moderator dashboard, 2026-12-28 design: brand and pill navigation in the
  // sidebar, the signed-in staff member and Sign out at its foot.
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1280px] flex-wrap">
      <aside className="flex max-w-[232px] flex-[1_1_200px] flex-col px-4 py-6 max-[640px]:max-w-none">
        <div className="flex items-center gap-2 px-4 pb-6">
          <span className="font-brand text-[26px] font-bold text-pd">HerVoice</span>
          <Badge tone="chip">{t("badge")}</Badge>
        </div>
        <StaffNav
          label={t("nav.label")}
          items={[
            { href: "/staff", label: t("nav.queue"), count: counts.queue },
            { href: "/staff/appeals", label: t("nav.appeals"), count: counts.appeals },
            { href: "/staff/aliases", label: t("nav.aliases") },
          ]}
          adminLabel={t("nav.adminOnly")}
          adminItems={
            staff.role === "admin"
              ? [
                  { href: "/staff/hub", label: t("nav.hub") },
                  { href: "/staff/learn", label: t("nav.learn") },
                  { href: "/staff/team", label: t("nav.team") },
                  { href: "/staff/audit", label: t("nav.audit") },
                  { href: "/staff/settings", label: t("nav.settings") },
                ]
              : null
          }
          adminNote={staff.role === "admin" && staff.aal !== "aal2" ? t("nav.needs2fa") : null}
        />
        <div className="mt-auto px-4 pt-6">
          <p className="text-[12px] break-all text-mu">
            {staff.email} · {t(`roles.${staff.role}`)}
          </p>
          <form action={staffSignOut}>
            <button type="submit" className="h-11 text-[14px] font-semibold text-pd">
              {t("signOut")}
            </button>
          </form>
        </div>
      </aside>
      <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-4 px-6 pt-8 pb-16 min-[900px]:px-12 min-[900px]:pt-10">
        {children}
      </main>
    </div>
  );
}
