import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { Icon } from "@/components/Icon";
import { MascotAvatar } from "@/components/Mascot";
import type { FeedItem, FeedPost } from "@/lib/feed";
import { enter, PUSH } from "@/lib/motion";
import { isLong } from "@/lib/when";
import { AppealForm, EmergencyLink } from "./AppealForm";
import { DeleteButton } from "./DeleteButton";
import { ReportButton } from "./ReportButton";

type Viewer = { memberId: string | null };
type Side = "left" | "right";

async function labels() {
  const [t, format] = await Promise.all([getTranslations("space"), getFormatter()]);
  const when = (item: FeedItem) => format.relativeTime(new Date(item.publishedAt ?? item.createdAt), new Date());
  return { t, when };
}

/** Voice text (Figma: Be Vietnam Pro Medium 20; Burmese in Padauk 21 with tall lines). */
const VOICE_TEXT = {
  feed: "text-[20px] leading-[1.4] font-medium tracking-[-0.01em]",
  thread: "text-[24px] leading-[1.42] font-medium tracking-[-0.01em]",
};
const BURMESE =
  "[&:lang(my)]:text-[21px] [&:lang(my)]:leading-[1.65] [&:lang(my)]:font-normal [&:lang(my)]:tracking-normal";

function Body({ item, className = "" }: { item: FeedItem; className?: string }) {
  return (
    <p lang={item.lang} className={`break-words whitespace-pre-line ${BURMESE} ${className}`}>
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
    <div className="text-[12px] leading-[1.45] text-mu">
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

function StatusBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="shrink-0 rounded-full bg-gold px-2.5 py-1 text-[12px] leading-[17px] font-semibold text-[#211a2b]">
      {children}
    </span>
  );
}

/** The member's own item that others can't see (SS-8): the mist "Pending post" card. */
export async function OwnUnpublishedCard({ item }: { item: FeedItem }) {
  const { t, when } = await labels();
  const status = hiddenStatus(item);
  const meta = [t("you"), when(item), item.tag && t(`tags.${item.tag}`)].filter(Boolean).join(" · ");
  return (
    <article {...enter({ delay: 0.5, y: 30 }, "flex flex-col gap-2.5 rounded-[26px] bg-mist px-5 pt-[18px] pb-2")}>
      <div className="flex items-center justify-between gap-3" role="status">
        <span className="text-[13px] text-mu">{meta}</span>
        <StatusBadge>{t(`status.${status}`)}</StatusBadge>
      </div>
      <Body item={item} className="text-[17px] leading-[1.42] font-medium tracking-[-0.01em]" />
      <StatusDetails item={item} />
      <div>
        <DeleteButton postId={item.id} tone="link" />
      </div>
    </article>
  );
}

/** Avatar, name and "2h · Safety · Burmese", mirrored for a right-hand speaker. */
function Speaker({
  item,
  meta,
  you,
  formerMember,
  side,
}: {
  item: FeedItem;
  meta: string;
  you: string | null;
  formerMember: string;
  side: Side;
}) {
  return (
    <div className={`flex items-center gap-2.5 ${side === "right" ? "flex-row-reverse text-right" : ""}`}>
      <MascotAvatar who={item.author?.avatar ?? "linh"} size={46} />
      <div className="min-w-0 leading-[1.4]">
        <b className="block text-[14px] font-semibold text-tx">
          {item.author?.alias ?? formerMember}
          {you && <span className="font-normal text-mu"> · {you}</span>}
        </b>
        <span className="block text-[12px] leading-[1.45] text-mu">{meta}</span>
      </div>
    </div>
  );
}

/**
 * One voice: the speaker, then a speech bubble with the speaker-side top
 * corner tucked in. Left voices are lilac, right voices deep violet (Figma
 * "Voice" frames). The feed alternates sides, and each voice comes in from
 * its own side of the screen.
 */
function Voice({
  item,
  side,
  size,
  meta,
  you,
  formerMember,
  delay,
  clamp,
  children,
  actions,
}: {
  item: FeedItem;
  side: Side;
  size: "feed" | "thread";
  meta: string;
  you: string | null;
  formerMember: string;
  /** Seconds before it comes in. */
  delay: number;
  /** Shorten a long body to a few lines; the caller adds "Read more". */
  clamp?: boolean;
  children?: React.ReactNode;
  actions: React.ReactNode;
}) {
  const right = side === "right";
  return (
    <article
      {...enter(
        { delay, x: right ? 320 : -320, move: 0.9, fade: 0.3, spring: true },
        `relative flex max-w-[440px] flex-col gap-2 ${right ? "self-end" : "self-start"} ${
          size === "thread" ? "w-[85%]" : "w-[80%]"
        }`,
      )}
    >
      <Speaker item={item} meta={meta} you={you} formerMember={formerMember} side={side} />
      <div
        className={`flex flex-col gap-3 rounded-[30px] px-5 pt-[18px] pb-1.5 ${
          right ? "rounded-tr-[8px] bg-deep text-white" : "rounded-tl-[8px] bg-lilac text-tx"
        }`}
      >
        <Body item={item} className={`${VOICE_TEXT[size]} ${clamp ? "line-clamp-6" : ""}`} />
        {children}
        <div className="-mt-2 flex items-center justify-between gap-3">{actions}</div>
      </div>
    </article>
  );
}

/** A published post in the feed (alternating sides) or at the top of a thread (right, larger). */
export async function PostCard({
  post,
  viewer,
  linkToThread,
  side = "right",
  delay = 0.2,
}: {
  post: FeedPost;
  viewer: Viewer;
  linkToThread: boolean;
  side?: Side;
  /** Seconds before it comes in. */
  delay?: number;
}) {
  const { t, when } = await labels();
  const isOwn = viewer.memberId !== null && post.authorId === viewer.memberId;
  const meta = [when(post), post.tag && t(`tags.${post.tag}`), t(`langs.${post.lang}`)].filter(Boolean).join(" · ");
  const deep = side === "right";
  const tone = deep ? "deep" : "quiet";
  const secondary = isOwn ? (
    <DeleteButton postId={post.id} backToFeed={!linkToThread} tone={tone} />
  ) : (
    viewer.memberId && <ReportButton postId={post.id} tone={tone} />
  );
  const strong = `text-[13px] font-semibold ${deep ? "text-white" : "text-pd"}`;
  const clamp = linkToThread && isLong(post.body);

  return (
    <Voice
      item={post}
      side={side}
      size={linkToThread ? "feed" : "thread"}
      meta={meta}
      you={isOwn ? t("you") : null}
      formerMember={t("formerMember")}
      delay={delay}
      clamp={clamp}
      actions={
        <>
          {linkToThread ? (
            <Link
              href={`/space/${post.id}`}
              transitionTypes={PUSH}
              className={`inline-flex min-h-11 items-center no-underline ${strong}`}
            >
              {t("replyCount", { count: post.replyCount })}
            </Link>
          ) : (
            <p className={`flex min-h-11 items-center ${strong}`}>{t("replies", { count: post.replyCount })}</p>
          )}
          {secondary}
        </>
      }
    >
      {clamp && (
        <Link
          href={`/space/${post.id}`}
          transitionTypes={PUSH}
          className={`-mt-1 inline-flex min-h-11 items-center gap-1 self-start text-[14px] font-semibold underline underline-offset-4 ${
            deep ? "text-white" : "text-pd"
          }`}
        >
          {t("readMore")}
          <Icon name="arrow" size={16} />
        </Link>
      )}
      {linkToThread && post.latestReply && (
        <div className={`rounded-[18px] px-3.5 py-3 ${deep ? "bg-violet text-white" : "bg-paper text-tx"}`}>
          <p className="text-[13px] leading-[1.45] font-semibold">
            {post.latestReply.author?.alias ?? t("formerMember")} · {when(post.latestReply)}
          </p>
          <Body item={post.latestReply} className="mt-1 line-clamp-3 text-[14px] leading-[1.45]" />
        </div>
      )}
    </Voice>
  );
}

/** A reply inside a thread: a lilac voice on the left. The author also sees their own unpublished replies. */
export async function ReplyRow({
  reply,
  viewer,
  delay,
  anchor,
}: {
  reply: FeedItem;
  viewer: Viewer;
  /** Seconds before it comes in. */
  delay: number;
  /** id for "More replies" to jump to. */
  anchor?: string;
}) {
  const { t, when } = await labels();
  const isOwn = viewer.memberId !== null && reply.authorId === viewer.memberId;
  const unpublished = reply.status !== "published";

  return (
    <li id={anchor} className="flex scroll-mt-24 flex-col">
      <Voice
        item={reply}
        side="left"
        size="feed"
        meta={[when(reply), t(`langs.${reply.lang}`)].join(" · ")}
        you={isOwn ? t("you") : null}
        formerMember={t("formerMember")}
        delay={delay}
        actions={
          <>
            <span />
            {isOwn ? <DeleteButton postId={reply.id} /> : viewer.memberId && <ReportButton postId={reply.id} />}
          </>
        }
      >
        {unpublished && (
          <div className="flex flex-col items-start gap-1.5">
            <StatusBadge>{t(`status.${hiddenStatus(reply)}`)}</StatusBadge>
            <StatusDetails item={reply} />
          </div>
        )}
      </Voice>
    </li>
  );
}
