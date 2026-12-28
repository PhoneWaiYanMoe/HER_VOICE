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
};

export type FeedPost = FeedItem & { replyCount: number; latestReply: FeedItem | null };

export const feedQuerySchema = z.object({
  tag: z.enum(tags).optional().catch(undefined),
  lang: z.enum(locales).optional().catch(undefined),
  before: z.iso.datetime({ offset: true }).optional().catch(undefined),
});
export type FeedQuery = z.infer<typeof feedQuerySchema>;

const COLUMNS = "id, parent_id, author_id, tag, lang, body, status, urgent, created_at, published_at";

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
  };
}

/** Published replies per post, plus the newest one for the preview. */
async function withReplies(supabase: Supabase, posts: Row[], authors: Map<string, Author>): Promise<FeedPost[]> {
  if (posts.length === 0) return [];
  const { data } = await supabase
    .from("posts")
    .select(COLUMNS)
    .in(
      "parent_id",
      posts.map((p) => p.id),
    )
    .eq("status", "published")
    .order("published_at", { ascending: false });
  const replies = (data ?? []) as Row[];
  const replyAuthors = await authorsFor(supabase, replies);
  for (const [k, v] of replyAuthors) authors.set(k, v);

  return posts.map((post) => {
    const own = replies.filter((r) => r.parent_id === post.id);
    return {
      ...toItem(post, authors),
      replyCount: own.length,
      latestReply: own[0] ? toItem(own[0], authors) : null,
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
    mine: mineRows.map((r) => ({ ...toItem(r, authors), replyCount: 0, latestReply: null })),
    posts: await withReplies(supabase, page, authors),
    nextBefore: pubRows.length > PAGE_SIZE ? (page.at(-1)?.published_at ?? null) : null,
  };
}

export async function getThread(id: string): Promise<{ post: FeedItem; replies: FeedItem[] } | null> {
  if (!supabasePublicEnv() || !z.uuid().safeParse(id).success) return null;
  const supabase = await createSupabaseServerClient();

  const [{ data: post }, { data: replies }] = await Promise.all([
    supabase.from("posts").select(COLUMNS).eq("id", id).is("parent_id", null).maybeSingle(),
    supabase.from("posts").select(COLUMNS).eq("parent_id", id).order("created_at", { ascending: true }),
  ]);
  if (!post) return null;

  const rows = [post as Row, ...((replies ?? []) as Row[])];
  const authors = await authorsFor(supabase, rows);
  return {
    post: toItem(post as Row, authors),
    replies: ((replies ?? []) as Row[]).map((r) => toItem(r, authors)),
  };
}
