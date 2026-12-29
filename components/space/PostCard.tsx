import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { Icon } from "@/components/Icon";
import { MascotAvatar } from "@/components/Mascot";
import { Badge, stagger } from "@/components/ui";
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
    <article className="animate-rise rounded-card border border-bd bg-bg px-5 pt-4 pb-3">
      <div className="flex items-center gap-2.5 text-[14px] text-mu" role="status">
        <Icon name="clock" size={20} className="shrink-0 text-p" />
        <span className="flex-1">
          <b className="font-semibold text-tx">{t(`status.${status}`)}</b> · {when(item)}
          {item.tag && <> · {t(`tags.${item.tag}`)}</>}
        </span>
        <DeleteButton postId={item.id} icon="default" />
      </div>
      <Body item={item} className="mt-2 mb-2 text-[17px]" />
      <StatusDetails item={item} />
    </article>
  );
}

function AuthorLine({
  item,
  meta,
  you,
  formerMember,
  size = 44,
  ground,
  muted = "text-mu",
  action,
}: {
  item: FeedItem;
  meta: string;
  you: string | null;
  formerMember: string;
  size?: number;
  ground?: string;
  muted?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <MascotAvatar who={item.author?.avatar ?? "linh"} size={size} ground={ground} />
      <div className="min-w-0 flex-1 leading-[1.35]">
        <b className="text-[15px] font-semibold">
          {item.author?.alias ?? formerMember}
          {you && <span className={`font-normal ${muted}`}> · {you}</span>}
        </b>
        <div className={`text-[12px] ${muted}`}>{meta}</div>
      </div>
      {action}
    </div>
  );
}

/** Post text, large as in the 2026-12-28 design. Burmese needs a smaller size and taller lines. */
const POST_TEXT =
  "text-[21px] leading-[1.38] font-medium tracking-[-0.015em] [&:lang(my)]:text-[19px] [&:lang(my)]:leading-[1.8] [&:lang(my)]:tracking-normal";

/**
 * A published post in the feed or at the top of a thread. Feed cards
 * alternate between a lilac and a deep violet card (`tone`).
 */
export async function PostCard({
  post,
  viewer,
  linkToThread,
  tone = "tint",
  index = 0,
}: {
  post: FeedPost;
  viewer: Viewer;
  linkToThread: boolean;
  tone?: "tint" | "deep";
  /** Position in the feed, for the staggered entrance. */
  index?: number;
}) {
  const { t, when } = await labels();
  const isOwn = viewer.memberId !== null && post.authorId === viewer.memberId;
  const meta = [when(post), post.tag && t(`tags.${post.tag}`), t(`langs.${post.lang}`)].filter(Boolean).join(" · ");
  const deep = tone === "deep";
  const muted = deep ? "text-on-deep-mu" : "text-mu";
  const action = isOwn ? (
    <DeleteButton postId={post.id} backToFeed={!linkToThread} icon={deep ? "deep" : "default"} />
  ) : (
    viewer.memberId && <ReportButton postId={post.id} icon={deep ? "deep" : "default"} />
  );
  const replies = (
    <>
      <Icon name="space" size={20} />
      {post.replyCount}
    </>
  );

  return (
    <article
      style={stagger(index)}
      className={`animate-rise rounded-card px-5 pt-[18px] pb-3 ${deep ? "bg-deep text-on-deep" : "bg-tint text-tx"}`}
    >
      <AuthorLine
        item={post}
        meta={meta}
        you={isOwn ? t("you") : null}
        formerMember={t("formerMember")}
        ground={deep ? "#D8C9EA" : "#FFFFFF"}
        muted={muted}
        action={action}
      />
      <Body item={post} className={`mt-3 mb-1.5 ${POST_TEXT}`} />
      {linkToThread && post.latestReply && (
        <div className={`mt-3 rounded-[18px] px-4 py-3 text-[14px] ${deep ? "bg-white/10" : "bg-bg"}`}>
          <b className="text-[13px] font-semibold">{post.latestReply.author?.alias ?? t("formerMember")}</b>{" "}
          <span className={`text-[12px] ${muted}`}>· {when(post.latestReply)}</span>
          <Body item={post.latestReply} className="line-clamp-3" />
        </div>
      )}
      {linkToThread ? (
        <Link
          href={`/space/${post.id}`}
          aria-label={t("replyCount", { count: post.replyCount })}
          className="inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-inherit no-underline"
        >
          {replies}
        </Link>
      ) : (
        <p className="flex min-h-11 items-center gap-2 text-[14px] font-semibold">
          <span className="sr-only">{t("replies", { count: post.replyCount })}</span>
          <span aria-hidden="true" className="contents">
            {replies}
          </span>
        </p>
      )}
    </article>
  );
}

/** A reply inside a thread. The author also sees their own unpublished replies, with a badge. */
export async function ReplyRow({ reply, viewer }: { reply: FeedItem; viewer: Viewer }) {
  const { t, when } = await labels();
  const isOwn = viewer.memberId !== null && reply.authorId === viewer.memberId;
  const unpublished = reply.status !== "published";

  return (
    <li className={`px-5 py-4 ${unpublished ? "bg-tint" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <AuthorLine
          item={reply}
          size={36}
          meta={[when(reply), t(`langs.${reply.lang}`)].join(" · ")}
          you={isOwn ? t("you") : null}
          formerMember={t("formerMember")}
        />
        {unpublished && <Badge>{t(`status.${hiddenStatus(reply)}`)}</Badge>}
      </div>
      <Body item={reply} className="mt-2 pl-12 text-[16px]" />
      {unpublished && (
        <div className="pl-12">
          <StatusDetails item={reply} />
        </div>
      )}
      <div className="flex justify-end">
        {isOwn ? <DeleteButton postId={reply.id} /> : viewer.memberId && <ReportButton postId={reply.id} />}
      </div>
    </li>
  );
}
