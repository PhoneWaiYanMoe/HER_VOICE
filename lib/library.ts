import "server-only";
import { createSupabaseServerClient } from "./supabase/server";
import { supabasePublicEnv } from "./supabase/env";
import type { Database } from "./supabase/database.types";

/** Support Hub and Learn reads. RLS returns only published entries to members and visitors. */

export type Organization = Pick<
  Database["public"]["Tables"]["organizations"]["Row"],
  "id" | "name" | "description" | "categories" | "city" | "website" | "phone" | "verification" | "last_checked"
>;
export type Article = Pick<
  Database["public"]["Tables"]["articles"]["Row"],
  "id" | "slug" | "category" | "title" | "body" | "read_minutes"
>;
export type SavedKind = Database["public"]["Enums"]["saved_kind"];

const ORG_COLUMNS = "id, name, description, categories, city, website, phone, verification, last_checked";
const ARTICLE_COLUMNS = "id, slug, category, title, body, read_minutes";

const verificationOrder = { verified: 0, contacted: 1, listed: 2 } as const;

export async function getOrganizations(): Promise<Organization[]> {
  if (!supabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("organizations")
    .select(ORG_COLUMNS)
    .eq("published", true)
    .order("sort_order")
    .order("name");
  // Verified partners first, as in the design; then the admin's order.
  return (data ?? []).sort((a, b) => verificationOrder[a.verification] - verificationOrder[b.verification]);
}

export async function getArticles(): Promise<Article[]> {
  if (!supabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("articles")
    .select(ARTICLE_COLUMNS)
    .eq("published", true)
    .order("sort_order")
    .order("created_at");
  return data ?? [];
}

export async function getArticle(slug: string): Promise<Article | null> {
  if (!supabasePublicEnv() || !/^[a-z0-9-]{2,80}$/.test(slug)) return null;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("articles")
    .select(ARTICLE_COLUMNS)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return data;
}

/** The signed-in member's saved item keys ("org:<id>", "article:<id>"). */
export async function getSavedKeys(memberId: string | undefined): Promise<Set<string>> {
  if (!memberId) return new Set();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("saved_items").select("item_type, item_id");
  return new Set((data ?? []).map((row) => `${row.item_type}:${row.item_id}`));
}

export type MeSummary = {
  posts: number;
  saved: { orgs: Pick<Organization, "id" | "name">[]; articles: Pick<Article, "id" | "slug" | "title">[] };
};

/**
 * ME-1 counts and saved lists. "Saved" counts saved articles, "Contacts"
 * counts saved Support Hub entries (services you may want to reach).
 */
export async function getMeSummary(memberId: string): Promise<MeSummary> {
  const supabase = await createSupabaseServerClient();
  const [posts, saved] = await Promise.all([
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("author_id", memberId)
      .is("parent_id", null)
      .is("author_deleted_at", null),
    supabase.from("saved_items").select("item_type, item_id").order("created_at", { ascending: false }),
  ]);
  const orgIds = (saved.data ?? []).filter((s) => s.item_type === "org").map((s) => s.item_id);
  const articleIds = (saved.data ?? []).filter((s) => s.item_type === "article").map((s) => s.item_id);

  const [orgs, articles] = await Promise.all([
    orgIds.length
      ? supabase.from("organizations").select("id, name").in("id", orgIds).eq("published", true)
      : { data: [] },
    articleIds.length
      ? supabase.from("articles").select("id, slug, title").in("id", articleIds).eq("published", true)
      : { data: [] },
  ]);
  return { posts: posts.count ?? 0, saved: { orgs: orgs.data ?? [], articles: articles.data ?? [] } };
}
