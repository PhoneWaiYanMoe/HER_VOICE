import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/PageIntro";
import { QueueCard } from "@/components/staff/QueueCard";
import { chipStyle } from "@/components/ui";
import { getQueue, getStaffCounts, queueTabs, requireStaff, type QueueTab } from "@/lib/staff";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** MOD-3: the review queue. Urgent first, then oldest first. */
export default async function QueuePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const { tab: rawTab } = await searchParams;
  const tab: QueueTab = queueTabs.includes(rawTab as QueueTab) ? (rawTab as QueueTab) : "all";

  const supabase = await createSupabaseServerClient();
  const [t, items, counts, threshold] = await Promise.all([
    getTranslations("staff.queue"),
    getQueue(tab),
    getStaffCounts(),
    supabase.from("settings").select("value").eq("key", "trust_threshold").maybeSingle(),
  ]);
  const trustThreshold = Number(threshold.data?.value ?? 3);
  const tabCount: Record<QueueTab, number> = {
    all: counts.queue,
    urgent: counts.urgent,
    pending: counts.pending,
    hidden: counts.hidden,
  };

  return (
    <>
      <PageIntro title={t("title")} sub={t("lead")} />
      <nav aria-label={t("title")} className="flex flex-wrap gap-1.5">
        {queueTabs.map((key) => (
          <Link
            key={key}
            href={key === "all" ? "/staff" : `/staff?tab=${key}`}
            aria-current={tab === key ? "true" : undefined}
            className={chipStyle}
          >
            <span className={key === "urgent" && tab !== key ? "text-al" : undefined}>
              {t(`tabs.${key}`)} {tabCount[key]}
            </span>
          </Link>
        ))}
      </nav>
      {items.length === 0 ? (
        <p className="py-10 text-center text-mu">{t("empty")}</p>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <QueueCard key={item.id} item={item} trustThreshold={trustThreshold} />
          ))}
        </div>
      )}
    </>
  );
}
