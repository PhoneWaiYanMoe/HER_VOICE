-- HerVoice · migration 1: schema
-- Implements docs/DESIGN.md §3. Row Level Security is enabled on every table
-- with NO policies, so everything is denied until migration 2 adds policies.

-- ─── Enums ──────────────────────────────────────────────────────────────────
create type public.app_role      as enum ('member', 'moderator', 'admin');
create type public.trust_level   as enum ('new', 'trusted');
create type public.avatar_kind   as enum ('linh', 'mya');
create type public.lang_code     as enum ('en', 'vi', 'my');
create type public.post_tag      as enum ('share', 'lgbtq', 'support', 'safety', 'equality');
create type public.post_status   as enum ('pending', 'published', 'hidden', 'removed');
create type public.report_reason as enum ('identifying_info', 'hate_harassment', 'explicit', 'recruiting', 'fake_advice', 'spam', 'other');
create type public.reject_reason as enum ('identifying_info', 'hate_harassment', 'explicit', 'recruiting', 'fake_advice', 'spam', 'off_topic');
create type public.appeal_status as enum ('open', 'upheld', 'overturned');
create type public.verification  as enum ('listed', 'contacted', 'verified');
create type public.saved_kind    as enum ('org', 'article');

-- ─── Profiles: one per auth user. No personal data. ─────────────────────────
create table public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  alias          text not null unique check (char_length(alias) between 3 and 24),
  avatar         public.avatar_kind not null default 'linh',
  role           public.app_role not null default 'member',
  trust          public.trust_level not null default 'new',
  approved_count int not null default 0 check (approved_count >= 0),
  strikes        int not null default 0 check (strikes >= 0),
  suspended_at   timestamptz,
  country        char(2) not null default 'VN',
  created_at     timestamptz not null default now(),
  last_seen_at   timestamptz not null default now()
);

-- ─── Posts and replies (one table → one moderation queue) ──────────────────
create table public.posts (
  id            uuid primary key default gen_random_uuid(),
  parent_id     uuid references public.posts (id) on delete cascade,
  author_id     uuid references public.profiles (id) on delete set null, -- null = "Former member"
  tag           public.post_tag,                 -- top-level posts only
  lang          public.lang_code not null,
  body          text not null,
  status        public.post_status not null default 'pending',
  urgent        boolean not null default false,
  report_count  int not null default 0,
  reject_reason public.reject_reason,
  created_at    timestamptz not null default now(),
  published_at  timestamptz,
  moderated_by  uuid references public.profiles (id) on delete set null,
  moderated_at  timestamptz,
  constraint posts_body_len check (
    char_length(body) between 1 and (case when parent_id is null then 2000 else 1000 end)
  ),
  constraint posts_tag_on_top_level check ((parent_id is null) = (tag is not null))
);
create index posts_feed_idx   on public.posts (status, created_at desc) where parent_id is null;
create index posts_thread_idx on public.posts (parent_id, created_at) where parent_id is not null;
create index posts_author_idx on public.posts (author_id);
create index posts_queue_idx  on public.posts (urgent desc, created_at) where status in ('pending', 'hidden');

-- ─── Reports: one per person per item ───────────────────────────────────────
create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references public.posts (id) on delete cascade,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reason      public.report_reason not null,
  created_at  timestamptz not null default now(),
  unique (post_id, reporter_id)
);

-- ─── Appeals: one per decision ──────────────────────────────────────────────
create table public.appeals (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null unique references public.posts (id) on delete cascade,
  author_id   uuid not null references public.profiles (id) on delete cascade,
  message     text not null check (char_length(message) between 1 and 500),
  status      public.appeal_status not null default 'open',
  resolved_by uuid references public.profiles (id) on delete set null,
  resolved_at timestamptz,
  created_at  timestamptz not null default now()
);

-- ─── Staff-written content (trilingual jsonb: {"en": "...", "vi": "...", "my": "..."}) ─
create table public.organizations (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  description  jsonb not null default '{}'::jsonb,
  categories   text[] not null default '{}',
  city         text,
  website      text check (website is null or website ~ '^https://'),
  phone        text,
  verification public.verification not null default 'listed',
  last_checked date not null default current_date,
  published    boolean not null default false,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.articles (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category     jsonb not null default '{}'::jsonb,
  title        jsonb not null default '{}'::jsonb,
  body         jsonb not null default '{}'::jsonb,
  read_minutes int not null default 3 check (read_minutes between 1 and 60),
  published    boolean not null default false,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ─── Per-member saved items ─────────────────────────────────────────────────
create table public.saved_items (
  member_id  uuid not null references public.profiles (id) on delete cascade,
  item_type  public.saved_kind not null,
  item_id    uuid not null,
  created_at timestamptz not null default now(),
  primary key (member_id, item_type, item_id)
);

-- ─── Audit log: append-only, no content text ────────────────────────────────
create table public.audit_log (
  id          bigint generated always as identity primary key,
  staff_id    uuid references public.profiles (id) on delete set null,
  action      text not null,
  target_type text not null,
  target_id   text not null,
  reason      text,
  created_at  timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);

-- ─── Settings and urgent-disclosure phrases ─────────────────────────────────
create table public.settings (
  key   text primary key,
  value jsonb not null
);
insert into public.settings (key, value) values
  ('report_threshold', '3'),
  ('trust_threshold',  '3'),
  ('rate_limits',      '{"posts_per_hour": 5, "replies_per_hour": 20, "reports_per_hour": 20}');

create table public.danger_phrases (
  id     bigint generated always as identity primary key,
  lang   public.lang_code not null,
  phrase text not null,
  unique (lang, phrase)
);

-- ─── Role helpers (used by policies in migration 2) ─────────────────────────
-- SECURITY DEFINER so they can read profiles without recursing into its RLS.
create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('moderator', 'admin') and suspended_at is null
  );
$$;

-- Admin actions also require a second factor (aal2) in the current session.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
     and exists (
       select 1 from public.profiles
       where id = (select auth.uid()) and role = 'admin' and suspended_at is null
     );
$$;

-- ─── Deny by default ────────────────────────────────────────────────────────
alter table public.profiles       enable row level security;
alter table public.posts          enable row level security;
alter table public.reports        enable row level security;
alter table public.appeals        enable row level security;
alter table public.organizations  enable row level security;
alter table public.articles       enable row level security;
alter table public.saved_items    enable row level security;
alter table public.audit_log      enable row level security;
alter table public.settings       enable row level security;
alter table public.danger_phrases enable row level security;

-- The audit log can never be changed, not even by the service role through PostgREST.
revoke update, delete, truncate on public.audit_log from anon, authenticated, service_role;
