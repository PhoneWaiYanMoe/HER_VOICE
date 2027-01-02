-- Scale: keep every page's cost independent of how big the community grows.
-- Feed indexes that match the feed query, reply counts computed in the
-- database, and accent-insensitive search for the Support Hub and Learn.

create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- ─── SafeSpace feed ─────────────────────────────────────────────────────────
-- The feed reads published top-level posts newest first, optionally by topic
-- or language, and pages with published_at < cursor (lib/feed.ts).
create index posts_published_idx on public.posts (published_at desc)
  where status = 'published' and parent_id is null;
create index posts_published_tag_idx on public.posts (tag, published_at desc)
  where status = 'published' and parent_id is null;
create index posts_published_lang_idx on public.posts (lang, published_at desc)
  where status = 'published' and parent_id is null;

-- Published reply count and newest reply per post, for a page of the feed.
-- Runs as the caller, so RLS applies; it only ever counts published replies.
create function public.reply_stats(post_ids uuid[])
returns table (post_id uuid, reply_count int, latest_id uuid)
language sql stable security invoker set search_path = '' as $$
  select p.parent_id, count(*)::int, (array_agg(p.id order by p.published_at desc))[1]
  from public.posts p
  where p.parent_id = any (post_ids)
    and p.status = 'published'
    and cardinality(post_ids) <= 50
  group by p.parent_id
$$;
grant execute on function public.reply_stats(uuid[]) to anon, authenticated;

-- ─── Search text ────────────────────────────────────────────────────────────
-- Lower case without tone marks, đ → d: "Hà Nội" is stored as "ha noi".
-- Matches foldForSearch() in lib/content.ts. Declared immutable (the
-- two-argument unaccent with a fixed dictionary) so it can feed a stored
-- generated column and an index.
create function public.fold(t text) returns text
language sql immutable parallel safe set search_path = '' as $$
  select regexp_replace(
    replace(extensions.unaccent('extensions.unaccent'::regdictionary, lower(coalesce(t, ''))), 'đ', 'd'),
    '\s+', ' ', 'g')
$$;

create function public.org_search_text(name text, city text, description jsonb, categories text[]) returns text
language sql immutable parallel safe set search_path = '' as $$
  select public.fold(
    coalesce(name, '') || ' ' || coalesce(city, '') || ' ' ||
    coalesce(description ->> 'en', '') || ' ' || coalesce(description ->> 'vi', '') || ' ' ||
    coalesce(description ->> 'my', '') || ' ' || array_to_string(categories, ' '))
$$;

create function public.article_search_text(title jsonb, category jsonb) returns text
language sql immutable parallel safe set search_path = '' as $$
  select public.fold(
    coalesce(title ->> 'en', '') || ' ' || coalesce(title ->> 'vi', '') || ' ' || coalesce(title ->> 'my', '') || ' ' ||
    coalesce(category ->> 'en', '') || ' ' || coalesce(category ->> 'vi', '') || ' ' || coalesce(category ->> 'my', ''))
$$;

-- Generated columns: computed on every write, no trigger and no audit noise.
alter table public.organizations
  add column search_text text generated always as
    (public.org_search_text(name, city, description, categories)) stored;
alter table public.articles
  add column search_text text generated always as (public.article_search_text(title, category)) stored;

create index organizations_search_idx on public.organizations using gin (search_text extensions.gin_trgm_ops);
create index articles_search_idx on public.articles using gin (search_text extensions.gin_trgm_ops);
-- Learn filters by category (its English name is the key).
create index articles_category_idx on public.articles ((category ->> 'en')) where published;

-- ─── Staff: how long the oldest item has waited ─────────────────────────────
-- At volume the limit is moderators, not the database: show the backlog's age.
create or replace function public.staff_counts() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_staff();
  return jsonb_build_object(
    'queue',   (select count(*) from public.posts where status in ('pending', 'hidden') and author_deleted_at is null),
    'urgent',  (select count(*) from public.posts where status in ('pending', 'hidden') and urgent and author_deleted_at is null),
    'pending', (select count(*) from public.posts where status = 'pending' and author_deleted_at is null),
    'hidden',  (select count(*) from public.posts where status = 'hidden' and author_deleted_at is null),
    'appeals', (select count(*) from public.appeals where status = 'open'),
    'oldest',  (select min(created_at) from public.posts where status in ('pending', 'hidden') and author_deleted_at is null)
  );
end;
$$;
