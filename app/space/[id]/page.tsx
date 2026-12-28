import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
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
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto max-w-[760px] pb-8">
        <div className="px-5 pt-4">
          <Link href="/space" className={buttonStyles.text}>
            ← {t("backToFeed")}
          </Link>
        </div>

        {!thread ? (
          <p className="px-5 py-10 text-center text-mu">{t("notFound")}</p>
        ) : thread.post.status !== "published" ? (
          <div className="px-5 pt-2">
            <OwnUnpublishedCard item={thread.post} />
          </div>
        ) : (
          <>
            <h1 className="sr-only">{thread.post.author?.alias ?? t("formerMember")}</h1>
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
              <p className="px-5 py-6 text-[14px] text-mu">{t("noReplies")}</p>
            ) : (
              <ul className="divide-y divide-bd border-b border-bd">
                {thread.replies.map((reply) => (
                  <ReplyRow key={reply.id} reply={reply} viewer={viewer} />
                ))}
              </ul>
            )}
            <section className="px-5 pt-5">
              {member ? (
                <ReplyForm parentId={thread.post.id} trusted={member.trust === "trusted" || member.role !== "member"} />
              ) : (
                <div className="flex flex-col gap-3 rounded-panel bg-sf p-5">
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
