import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { MascotAvatar } from "@/components/Mascot";
import { Badge } from "@/components/ui";
import type { FeedItem, FeedPost } from "@/lib/feed";
import { AppealForm, EmergencyLink } from "./AppealForm";
import { DeleteButton } from "./DeleteButton";
import { ReportButton } from "./ReportButton";

type Viewer = { memberId: string | null };

async function labels() {
  const [t, format] = await Promise.all([getTranslations("space"), getFormatter()]);
  const when = (item: FeedItem) => format.relativeTime(new Date(item.publishedAt ?? item.createdAt), new Date());
  return { t, when };
}

function Body({ item, className = "" }: { item: FeedItem; className?: string }) {
  return (
    <p lang={item.lang} className={`break-words whitespace-pre-line ${className}`}>
      {item.body}
    </p>
  );
}

type HiddenStatus = "pending" | "hidden" | "removed" | "private";
const hiddenStatus = (item: FeedItem): HiddenStatus =>
  item.keptPrivate ? "private" : (item.status as Exclude<HiddenStatus, "private">);

/**
 * Why the author's item is not public, and what they can do: the removal reason
 * and an appeal (MOD-5, MOD-6), or for an urgent post kept private, a
 * supportive note with help, never a violation (MOD-7).
 */
async function StatusDetails({ item }: { item: FeedItem }) {
  const { t } = await labels();
  const status = hiddenStatus(item);
  return (
    <div className="text-[12px] text-mu">
      <p>{t(`statusNote.${status}`)}</p>
      {status === "removed" && item.rejectReason && (
        <p className="mt-1">
          <b className="font-semibold text-tx-2">{t("reasonLabel")}</b> {t(`rejectReasons.${item.rejectReason}`)}
        </p>
      )}
      {status === "private" && (
        <div className="mt-1 flex flex-wrap gap-x-4">
          <EmergencyLink label={t("privateHelp.emergency")} />
          <Link href="/hub" className="inline-flex min-h-11 items-center text-[13px] font-semibold text-pd">
            {t("privateHelp.hub")}
          </Link>
        </div>
      )}
      {status === "removed" &&
        (item.appeal ? (
          <p className="mt-1">
            {t(`appeal.status.${item.appeal.status}`)}
            {item.appeal.note && <> · {item.appeal.note}</>}
          </p>
        ) : (
          <AppealForm postId={item.id} />
        ))}
    </div>
  );
}

/** The member's own item that others can't see (SS-8): pending, hidden or removed. */
export async function OwnUnpublishedCard({ item }: { item: FeedItem }) {
  const { t, when } = await labels();
  const status = hiddenStatus(item);
  return (
    <article className="rounded-panel bg-sf p-[18px]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-mu">
          <b className="text-[14px] font-semibold text-tx">{t("you")}</b> · {when(item)}
          {item.tag && <> · {t(`tags.${item.tag}`)}</>}
        </span>
        <Badge>{t(`status.${status}`)}</Badge>
      </div>
      <Body item={item} className="mt-2.5 mb-2" />
      <StatusDetails item={item} />
      <div className="mt-1 flex justify-end">
        <DeleteButton postId={item.id} />
      </div>
    </article>
  );
}

function AuthorLine({
  item,
  meta,
  you,
  formerMember,
  size = 40,
}: {
  item: FeedItem;
  meta: string;
  you: string | null;
  formerMember: string;
  size?: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <MascotAvatar who={item.author?.avatar ?? "linh"} size={size} />
      <div className="leading-[1.4]">
        <b className="text-[14px] font-semibold">
          {item.author?.alias ?? formerMember}
          {you && <span className="font-normal text-mu"> · {you}</span>}
        </b>
        <div className="text-[12px] text-mu">{meta}</div>
      </div>
    </div>
  );
}

/** A published post in the feed (mockup 3) or at the top of a thread. */
export async function PostCard({
  post,
  viewer,
  linkToThread,
}: {
  post: FeedPost;
  viewer: Viewer;
  linkToThread: boolean;
}) {
  const { t, when } = await labels();
  const isOwn = viewer.memberId !== null && post.authorId === viewer.memberId;
  const meta = [when(post), post.tag && t(`tags.${post.tag}`), t(`langs.${post.lang}`)].filter(Boolean).join(" · ");

  return (
    <article className="border-b border-bd px-5 pt-[22px] pb-2.5 last:border-b-0">
      <AuthorLine item={post} meta={meta} you={isOwn ? t("you") : null} formerMember={t("formerMember")} />
      <Body item={post} className="mt-2.5" />
      {linkToThread && post.latestReply && (
        <div className="mt-3 rounded-[14px] bg-sf px-3.5 py-3 text-[14px]">
          <b className="text-[13px] font-semibold">{post.latestReply.author?.alias ?? t("formerMember")}</b>{" "}
          <span className="text-[12px] text-mu">· {when(post.latestReply)}</span>
          <Body item={post.latestReply} className="line-clamp-3" />
        </div>
      )}
      <div className="mt-1 flex items-center justify-between">
        {linkToThread ? (
          <Link
            href={`/space/${post.id}`}
            className="inline-flex min-h-11 items-center text-[13px] font-semibold text-pd"
          >
            {t("replyCount", { count: post.replyCount })}
          </Link>
        ) : (
          <span className="text-[13px] font-semibold text-tx-2">{t("replies", { count: post.replyCount })}</span>
        )}
        {isOwn ? (
          <DeleteButton postId={post.id} backToFeed={!linkToThread} />
        ) : (
          viewer.memberId && <ReportButton postId={post.id} />
        )}
      </div>
    </article>
  );
}

/** A reply inside a thread. The author also sees their own unpublished replies, with a badge. */
export async function ReplyRow({ reply, viewer }: { reply: FeedItem; viewer: Viewer }) {
  const { t, when } = await labels();
  const isOwn = viewer.memberId !== null && reply.authorId === viewer.memberId;
  const unpublished = reply.status !== "published";

  return (
    <li className={`px-5 py-4 ${unpublished ? "bg-sf" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <AuthorLine
          item={reply}
          size={32}
          meta={[when(reply), t(`langs.${reply.lang}`)].join(" · ")}
          you={isOwn ? t("you") : null}
          formerMember={t("formerMember")}
        />
        {unpublished && <Badge>{t(`status.${hiddenStatus(reply)}`)}</Badge>}
      </div>
      <Body item={reply} className="mt-2 pl-11" />
      {unpublished && (
        <div className="pl-11">
          <StatusDetails item={reply} />
        </div>
      )}
      <div className="flex justify-end">
        {isOwn ? <DeleteButton postId={reply.id} /> : viewer.memberId && <ReportButton postId={reply.id} />}
      </div>
    </li>
  );
}
