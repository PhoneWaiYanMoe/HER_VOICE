import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Icon } from "@/components/Icon";
import { ReplyForm } from "@/components/space/Composer";
import { OwnUnpublishedCard, PostCard, ReplyRow } from "@/components/space/PostCard";
import { buttonStyles } from "@/components/ui";
import { getThread } from "@/lib/feed";
import { getMember } from "@/lib/session";

/** A post with its replies (SS-3). Replies are allowed only on published posts. */
export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [t, member, thread] = await Promise.all([getTranslations("space"), getMember(), getThread(id)]);
  const viewer = { memberId: member?.id ?? null };

  return (
    <>
      <AppHeader title={t("title")} />
      <DemoBanner />
      <main className="mx-auto flex max-w-[760px] flex-col gap-3 px-4 pb-8">
        <div>
          <Link href="/space" className="inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-pd">
            <Icon name="back" size={18} />
            {t("backToFeed")}
          </Link>
        </div>

        {!thread ? (
          <p className="px-5 py-10 text-center text-mu">{t("notFound")}</p>
        ) : thread.post.status !== "published" ? (
          <OwnUnpublishedCard item={thread.post} />
        ) : (
          <>
            <PostCard
              post={{
                ...thread.post,
                replyCount: thread.replies.filter((r) => r.status === "published").length,
                latestReply: null,
              }}
              viewer={viewer}
              linkToThread={false}
            />
            {thread.replies.length === 0 ? (
              <p className="px-1.5 py-4 text-[14px] text-mu">{t("noReplies")}</p>
            ) : (
              <ul className="divide-y divide-bd overflow-hidden rounded-group bg-sf">
                {thread.replies.map((reply) => (
                  <ReplyRow key={reply.id} reply={reply} viewer={viewer} />
                ))}
              </ul>
            )}
            <section className="pt-2">
              {member ? (
                <ReplyForm parentId={thread.post.id} trusted={member.trust === "trusted" || member.role !== "member"} />
              ) : (
                <div className="flex flex-col gap-3 rounded-card bg-sf p-5">
                  <p className="text-[14px] text-tx-2">{t("signInToPost")}</p>
                  <Link href="/start" className={buttonStyles.primary}>
                    {t("getStarted")}
                  </Link>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}
