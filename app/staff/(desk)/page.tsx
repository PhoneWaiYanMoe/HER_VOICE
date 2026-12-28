import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/PageIntro";
import { QueueCard } from "@/components/staff/QueueCard";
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
      <nav aria-label={t("title")} className="flex flex-wrap gap-6 border-b border-bd">
        {queueTabs.map((key) => (
          <Link
            key={key}
            href={key === "all" ? "/staff" : `/staff?tab=${key}`}
            aria-current={tab === key ? "page" : undefined}
            className={`flex h-11 items-center border-b-2 border-transparent text-[14px] no-underline aria-[current=page]:border-p aria-[current=page]:font-semibold aria-[current=page]:text-pd ${
              key === "urgent" ? "font-semibold text-al" : "text-mu"
            }`}
          >
            {t(`tabs.${key}`)} · {tabCount[key]}
          </Link>
        ))}
      </nav>
      {items.length === 0 ? (
        <p className="py-10 text-center text-mu">{t("empty")}</p>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <QueueCard key={item.id} item={item} trustThreshold={trustThreshold} />
          ))}
        </div>
      )}
    </>
  );
}
