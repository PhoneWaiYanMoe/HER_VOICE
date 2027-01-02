import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Icon } from "@/components/Icon";
import { Page } from "@/components/Page";
import { ReplyForm } from "@/components/space/Composer";
import { OwnUnpublishedCard, PostCard, ReplyRow } from "@/components/space/PostCard";
import { WaveBand } from "@/components/Wave";
import { buttonStyles } from "@/components/ui";
import { REPLY_PAGE, REPLY_SHOW_MAX, getThread } from "@/lib/feed";
import { showParam } from "@/lib/paging";
import { enter } from "@/lib/motion";
import { getMember } from "@/lib/session";

/**
 * A post with its replies (SS-3; Figma screen 6): the post as a deep voice on
 * the right, replies as lilac voices on the left, the reply form on a mist
 * wave. Replies are allowed only on published posts. Long threads show
 * REPLY_PAGE replies at a time, oldest first, with "More replies".
 */
export default async function ThreadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, raw] = await Promise.all([params, searchParams]);
  const show = showParam(REPLY_PAGE, REPLY_SHOW_MAX).parse(raw.show);
  const [t, member, thread] = await Promise.all([getTranslations("space"), getMember(), getThread(id, show)]);
  const viewer = { memberId: member?.id ?? null };
  const published = thread?.post.status === "published";

  return (
    <Page bg="paper" foot={thread && published ? "mist" : "paper"}>
      <AppHeader />
      <DemoBanner />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-3 px-4 pb-6">
          <div className="flex items-center justify-between gap-3">
            <Link href="/space" className="inline-flex min-h-11 items-center gap-1 text-[13px] font-semibold text-pd">
              <Icon name="back" size={18} />
              {t("backToFeed")}
            </Link>
            {/* In a long thread the reply box is far below: one tap gets there. */}
            {thread && published && thread.replyCount > 2 && (
              <a
                href="#reply"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-mist px-4 text-[13px] font-semibold text-pd no-underline"
              >
                <Icon name="space" size={16} />
                {t("jumpToReply")}
              </a>
            )}
          </div>

          {!thread ? (
            <p className="px-5 py-10 text-center text-mu">{t("notFound")}</p>
          ) : !published ? (
            <OwnUnpublishedCard item={thread.post} />
          ) : (
            <>
              <PostCard
                post={{
                  ...thread.post,
                  replyCount: thread.replyCount,
                  latestReply: null,
                }}
                viewer={viewer}
                linkToThread={false}
                side="right"
              />
              {thread.replies.length === 0 ? (
                <p className="px-1 py-4 text-[14px] text-mu">{t("noReplies")}</p>
              ) : (
                <>
                  <h2 className="mt-5 flex items-center gap-3 text-[13px] font-semibold text-mu">
                    {t("repliesOldestFirst")}
                    <span className="h-px flex-1 bg-lilac" aria-hidden />
                  </h2>
                  <ul className="mt-1 flex flex-col gap-6">
                    {thread.replies.map((reply, i) => (
                      <ReplyRow
                        key={reply.id}
                        reply={reply}
                        viewer={viewer}
                        // "More replies" adds to the page, so later ones come in at once.
                        delay={i < REPLY_PAGE ? 0.65 + Math.min(i, 2) * 0.45 : 0}
                        anchor={`r-${i}`}
                      />
                    ))}
                  </ul>
                </>
              )}
              {thread.more && (
                <div className="mt-2 flex flex-col items-center gap-2 text-center">
                  <p className="text-[13px] text-mu">
                    {t("showingReplies", { shown: thread.replies.length, total: thread.replyCount })}
                  </p>
                  <Link
                    href={`/space/${thread.post.id}?show=${show + REPLY_PAGE}#r-${thread.replies.length}`}
                    className={`${buttonStyles.mist} w-full max-w-[320px]`}
                  >
                    {t("moreReplies")}
                  </Link>
                </div>
              )}
            </>
          )}
        </div>

        {thread && published && (
          <WaveBand band="mist" amp={21} seconds={4} className="mt-auto flex-1">
            <section
              id="reply"
              aria-label={t("replyLabel")}
              className="mx-auto scroll-mt-16 w-full max-w-[760px] px-5 pt-[60px] pb-8"
            >
              <div {...enter({ delay: 1.1, y: 30 })}>
                {member ? (
                  <ReplyForm
                    parentId={thread.post.id}
                    trusted={member.trust === "trusted" || member.role !== "member"}
                  />
                ) : (
                  <div className="flex flex-col gap-4">
                    <p className="text-[15px] text-tx-2">{t("signInToPost")}</p>
                    <Link href="/start" className={buttonStyles.primary}>
                      {t("getStarted")}
                    </Link>
                  </div>
                )}
              </div>
            </section>
          </WaveBand>
        )}
      </main>
    </Page>
  );
}
