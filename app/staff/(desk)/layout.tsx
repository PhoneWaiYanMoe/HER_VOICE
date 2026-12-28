import { getTranslations } from "next-intl/server";
import { staffSignOut } from "@/app/actions/staff";
import { StaffNav } from "@/components/staff/StaffNav";
import { Badge, buttonStyles } from "@/components/ui";
import { getStaffCounts, requireStaff } from "@/lib/staff";

/**
 * Staff desk shell (mockup 6). Every page below calls requireStaff() itself as
 * well, because a layout is not re-run on every navigation.
 */
export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const [t, counts] = await Promise.all([getTranslations("staff"), getStaffCounts()]);

  return (
    <div className="min-h-dvh">
      <header className="flex min-h-16 flex-wrap items-center gap-3 border-b border-bd px-6 py-2">
        <span className="font-brand text-2xl text-pd italic">HerVoice</span>
        <Badge tone="chip">{t("badge")}</Badge>
        <span className="ml-auto text-[13px] text-mu">
          {staff.email} · {t(`roles.${staff.role}`)}
        </span>
        <form action={staffSignOut}>
          <button type="submit" className={buttonStyles.outline}>
            {t("signOut")}
          </button>
        </form>
      </header>
      <div className="mx-auto flex max-w-[1280px] flex-wrap gap-10 px-6 pt-8 pb-16">
        <div className="max-w-[220px] flex-[1_1_200px]">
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
        </div>
        <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-4">{children}</main>
      </div>
    </div>
  );
}
