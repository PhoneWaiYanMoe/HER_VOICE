import "server-only";
import { z } from "zod";
import { locales, type Locale } from "@/i18n/config";
import { tags, type Tag } from "./space";
import { createSupabaseServerClient } from "./supabase/server";
import { supabasePublicEnv } from "./supabase/env";

/**
 * Reads for SafeSpace. All of them run as the signed-in member (or as a
 * visitor), so RLS alone decides what is visible: published posts, plus the
 * member's own pending, hidden or removed items (SS-8).
 */
export const PAGE_SIZE = 20;

export type Author = { alias: string; avatar: "linh" | "mya" } | null;

export type FeedItem = {
  id: string;
  parentId: string | null;
  authorId: string | null;
  author: Author;
  tag: Tag | null;
  lang: Locale;
  body: string;
  status: "pending" | "published" | "hidden" | "removed";
  urgent: boolean;
  createdAt: string;
  publishedAt: string | null;
  rejectReason: string | null;
  keptPrivate: boolean;
  /** The author's own appeal on a removed item, if any (MOD-6). */
  appeal: { status: "open" | "upheld" | "overturned"; note: string | null } | null;
};

export type FeedPost = FeedItem & { replyCount: number; latestReply: FeedItem | null };

export const feedQuerySchema = z.object({
  tag: z.enum(tags).optional().catch(undefined),
  lang: z.enum(locales).optional().catch(undefined),
  before: z.iso.datetime({ offset: true }).optional().catch(undefined),
});
export type FeedQuery = z.infer<typeof feedQuerySchema>;

const COLUMNS =
  "id, parent_id, author_id, tag, lang, body, status, urgent, created_at, published_at, reject_reason, kept_private";

type Row = {
  id: string;
  parent_id: string | null;
  author_id: string | null;
  tag: Tag | null;
  lang: Locale;
  body: string;
  status: FeedItem["status"];
  urgent: boolean;
  created_at: string;
  published_at: string | null;
  reject_reason: string | null;
  kept_private: boolean;
};

type Supabase = Awaited<ReturnType<typeof createSupabaseServerClient>>;

async function authorsFor(supabase: Supabase, rows: Row[]): Promise<Map<string, Author>> {
  const ids = [...new Set(rows.map((r) => r.author_id).filter((id): id is string => Boolean(id)))];
  if (ids.length === 0) return new Map();
  const { data } = await supabase.from("public_profiles").select("id, alias, avatar").in("id", ids);
  return new Map((data ?? []).map((p) => [p.id!, { alias: p.alias!, avatar: p.avatar! }]));
}

function toItem(row: Row, authors: Map<string, Author>): FeedItem {
  return {
    id: row.id,
    parentId: row.parent_id,
    authorId: row.author_id,
    author: row.author_id ? (authors.get(row.author_id) ?? null) : null,
    tag: row.tag,
    lang: row.lang,
    body: row.body,
    status: row.status,
    urgent: row.urgent,
    createdAt: row.created_at,
    publishedAt: row.published_at,
    rejectReason: row.reject_reason,
    keptPrivate: row.kept_private,
    appeal: null,
  };
}

/** Appeals are readable by their author only (RLS), so this returns nothing for others. */
async function attachAppeals<T extends FeedItem>(supabase: Supabase, items: T[]): Promise<T[]> {
  const removed = items.filter((i) => i.status === "removed").map((i) => i.id);
  if (removed.length === 0) return items;
  const { data } = await supabase.from("appeals").select("post_id, status, resolution_note").in("post_id", removed);
  const byPost = new Map((data ?? []).map((a) => [a.post_id, { status: a.status, note: a.resolution_note }]));
  return items.map((i) => ({ ...i, appeal: byPost.get(i.id) ?? null }));
}

/**
 * Published reply count and the newest reply per post. The database counts
 * (reply_stats), so a post with thousands of replies costs the same as one
 * with two: only the newest reply of each post is fetched.
 */
async function withReplies(supabase: Supabase, posts: Row[], authors: Map<string, Author>): Promise<FeedPost[]> {
  if (posts.length === 0) return [];
  const { data: stats } = await supabase.rpc("reply_stats", { post_ids: posts.map((p) => p.id) });
  const byPost = new Map((stats ?? []).map((s) => [s.post_id, s]));
  const latestIds = (stats ?? []).map((s) => s.latest_id).filter(Boolean);
  const { data } = latestIds.length
    ? await supabase.from("posts").select(COLUMNS).in("id", latestIds)
    : { data: [] as Row[] };
  const latest = new Map(((data ?? []) as Row[]).map((r) => [r.id, r]));
  const replyAuthors = await authorsFor(supabase, [...latest.values()]);
  for (const [k, v] of replyAuthors) authors.set(k, v);

  return posts.map((post) => {
    const stat = byPost.get(post.id);
    const newest = stat ? latest.get(stat.latest_id) : undefined;
    return {
      ...toItem(post, authors),
      replyCount: stat?.reply_count ?? 0,
      latestReply: newest ? toItem(newest, authors) : null,
    };
  });
}

export async function getFeed(
  query: FeedQuery,
  memberId: string | null,
): Promise<{ mine: FeedPost[]; posts: FeedPost[]; nextBefore: string | null }> {
  if (!supabasePublicEnv()) return { mine: [], posts: [], nextBefore: null };
  const supabase = await createSupabaseServerClient();

  let published = supabase
    .from("posts")
    .select(COLUMNS)
    .is("parent_id", null)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(PAGE_SIZE + 1);
  if (query.tag) published = published.eq("tag", query.tag);
  if (query.lang) published = published.eq("lang", query.lang);
  if (query.before) published = published.lt("published_at", query.before);

  // The member's own items that others can't see yet, shown on top of the first page.
  const mineQuery =
    memberId && !query.before
      ? supabase
          .from("posts")
          .select(COLUMNS)
          .is("parent_id", null)
          .eq("author_id", memberId)
          .neq("status", "published")
          .order("created_at", { ascending: false })
          .limit(10)
      : null;

  const [pub, mine] = await Promise.all([published, mineQuery]);
  const pubRows = (pub.data ?? []) as Row[];
  const mineRows = (mine?.data ?? []) as Row[];
  const page = pubRows.slice(0, PAGE_SIZE);
  const authors = await authorsFor(supabase, [...page, ...mineRows]);

  return {
    mine: await attachAppeals(
      supabase,
      mineRows.map((r) => ({ ...toItem(r, authors), replyCount: 0, latestReply: null })),
    ),
    posts: await withReplies(supabase, page, authors),
    nextBefore: pubRows.length > PAGE_SIZE ? (page.at(-1)?.published_at ?? null) : null,
  };
}

/** Replies shown per step in a thread ("More replies" adds this many). */
export const REPLY_PAGE = 30;
/** Never render more than this in one page, whatever ?show= says. */
export const REPLY_SHOW_MAX = 300;

/**
 * A post and its replies, oldest first, the first `show` of them. The reply
 * count comes from the database, so the page knows whether there are more.
 */
export async function getThread(
  id: string,
  show = REPLY_PAGE,
): Promise<{ post: FeedItem; replies: FeedItem[]; replyCount: number; more: boolean } | null> {
  if (!supabasePublicEnv() || !z.uuid().safeParse(id).success) return null;
  const supabase = await createSupabaseServerClient();

  const [{ data: post }, { data: replies }, { data: stats }] = await Promise.all([
    supabase.from("posts").select(COLUMNS).eq("id", id).is("parent_id", null).maybeSingle(),
    supabase
      .from("posts")
      .select(COLUMNS)
      .eq("parent_id", id)
      .order("created_at", { ascending: true })
      .limit(show + 1),
    supabase.rpc("reply_stats", { post_ids: [id] }),
  ]);
  if (!post) return null;

  const all = (replies ?? []) as Row[];
  const page = all.slice(0, show);
  const authors = await authorsFor(supabase, [post as Row, ...page]);
  const [main] = await attachAppeals(supabase, [toItem(post as Row, authors)]);
  return {
    post: main,
    replies: await attachAppeals(
      supabase,
      page.map((r) => toItem(r, authors)),
    ),
    replyCount: stats?.[0]?.reply_count ?? 0,
    more: all.length > show,
  };
}
