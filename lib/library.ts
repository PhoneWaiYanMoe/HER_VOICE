import "server-only";
import { foldForSearch, orgCategories, searchWords, type OrgCategory, type Trilingual } from "./content";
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
/** Lists never load article bodies: a row is a few hundred bytes. */
const ARTICLE_LIST_COLUMNS = "id, slug, category, title, read_minutes";

export type ArticleSummary = Omit<Article, "body">;

/** Services shown per step in the Hub ("More services" adds this many), and the cap. */
export const ORG_PAGE = 20;
export const ORG_SHOW_MAX = 200;
/** Guides shown as colour bands on Learn, then per step in "All guides", and the cap. */
export const ARTICLE_BANDS = 6;
export const ARTICLE_PAGE = 20;
export const ARTICLE_SHOW_MAX = 200;

/**
 * HUB-1…3: one page of services. Every word must match the service's own
 * text (name, city, descriptions, category keys) or one of the reader's
 * labels for it, such as a translated category name or "Verified partner".
 * Verified partners first, then the admin's order.
 */
export async function searchOrganizations({
  q,
  cat,
  city,
  show,
  labels,
}: {
  q: string;
  cat?: OrgCategory;
  /** One of getOrgCities(). */
  city?: string;
  show: number;
  /** The reader's labels for categories and verification stages, so "pháp lý" finds legal aid. */
  labels: { categories: Record<OrgCategory, string>; verification: Record<Organization["verification"], string> };
}): Promise<{ orgs: Organization[]; total: number }> {
  if (!supabasePublicEnv()) return { orgs: [], total: 0 };
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("organizations")
    .select(ORG_COLUMNS, { count: "exact" })
    .eq("published", true)
    .order("verification", { ascending: false })
    .order("sort_order")
    .order("name")
    .order("id")
    .range(0, show - 1);
  if (cat) query = query.contains("categories", [cat]);
  if (city) query = query.eq("city", city);
  for (const word of searchWords(q)) {
    const alternatives = [`search_text.ilike.*${word}*`];
    const cats = orgCategories.filter((c) => foldForSearch(labels.categories[c]).includes(word));
    if (cats.length) alternatives.push(`categories.ov.{${cats.join(",")}}`);
    const stages = (["listed", "contacted", "verified"] as const).filter((v) =>
      foldForSearch(labels.verification[v]).includes(word),
    );
    if (stages.length) alternatives.push(`verification.in.(${stages.join(",")})`);
    query = query.or(alternatives.join(","));
  }
  const { data, count } = await query;
  return { orgs: data ?? [], total: count ?? 0 };
}

/** The cities that have a published service, A–Z, for the Hub's city filter. */
export async function getOrgCities(): Promise<string[]> {
  if (!supabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("organizations").select("city").eq("published", true).limit(2000);
  const cities = new Set((data ?? []).map((row) => row.city?.trim()).filter((c): c is string => Boolean(c)));
  return [...cities].sort((a, b) => a.localeCompare(b, "vi"));
}

/** LRN-1: the first guides in the admin's order, shown as colour bands. */
export async function getFeaturedArticles(): Promise<ArticleSummary[]> {
  if (!supabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("articles")
    .select(ARTICLE_LIST_COLUMNS)
    .eq("published", true)
    .order("sort_order")
    .order("created_at")
    .order("id")
    .limit(ARTICLE_BANDS);
  return data ?? [];
}

/** The categories in use, one per English name (the key), for the filter chips. */
export async function getArticleCategories(): Promise<Trilingual[]> {
  if (!supabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("articles").select("category").eq("published", true).limit(2000);
  const byKey = new Map<string, Trilingual>();
  for (const row of data ?? []) {
    const category = (row.category ?? {}) as Trilingual;
    if (category.en && !byKey.has(category.en)) byKey.set(category.en, category);
  }
  return [...byKey.values()].sort((a, b) => a.en!.localeCompare(b.en!));
}

/**
 * "All guides": the guides after the bands, or every guide matching a
 * category or search, `show` at a time.
 */
export async function getArticleList({
  q,
  cat,
  show,
}: {
  q: string;
  cat?: string;
  show: number;
}): Promise<{ articles: ArticleSummary[]; total: number }> {
  if (!supabasePublicEnv()) return { articles: [], total: 0 };
  const supabase = await createSupabaseServerClient();
  const words = searchWords(q);
  const filtered = Boolean(cat || words.length);
  const skip = filtered ? 0 : ARTICLE_BANDS;
  let query = supabase
    .from("articles")
    .select(ARTICLE_LIST_COLUMNS, { count: "exact" })
    .eq("published", true)
    .order("sort_order")
    .order("created_at")
    .order("id")
    .range(skip, skip + show - 1);
  if (cat) query = query.eq("category->>en", cat);
  for (const word of words) query = query.ilike("search_text", `%${word}%`);
  const { data, count } = await query;
  return { articles: data ?? [], total: Math.max(0, (count ?? 0) - skip) };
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
