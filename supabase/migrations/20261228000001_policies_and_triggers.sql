-- HerVoice · migration 2: privileges, Row Level Security policies, triggers
-- Implements docs/DESIGN.md §4 (triggers) and §5 (RLS table).
--
-- Two layers, both required:
--   1. GRANTs decide which tables and columns a role may touch at all.
--      This project does not grant anything to anon/authenticated by default.
--   2. RLS policies decide which rows.
-- Anything not granted here stays denied.

-- ─── Extra columns ──────────────────────────────────────────────────────────
-- An author deleting their own item soft-removes it (staff can still see it for
-- moderation) and the nightly job purges it after 30 days (DATA-3).
alter table public.posts add column author_deleted_at timestamptz;

-- Sign-up limit (global, so no IP addresses are needed).
update public.settings
   set value = value || '{"signups_per_hour": 100}'::jsonb
 where key = 'rate_limits';

-- ─── Privileges ─────────────────────────────────────────────────────────────
grant usage on schema public to anon, authenticated, service_role;

-- The service role (server only) is used for member sign-up, seeding and tests.
-- It never gets to change the audit log (see migration 1).
grant select, insert, update, delete on
  public.profiles, public.posts, public.reports, public.appeals,
  public.organizations, public.articles, public.saved_items,
  public.settings, public.danger_phrases
  to service_role;
grant select, insert on public.audit_log to service_role;
grant usage on all sequences in schema public to service_role;

-- Visitors (anon) and members (authenticated) can read; RLS picks the rows.
grant select on public.posts, public.organizations, public.articles to anon, authenticated;
grant select on public.profiles, public.reports, public.appeals, public.saved_items,
                public.audit_log, public.settings, public.danger_phrases to authenticated;

-- Members write only the columns they own. Everything else (status, urgent,
-- author_id, counts…) is set by triggers or staff functions.
grant insert (parent_id, tag, lang, body) on public.posts to authenticated;
grant insert (post_id, reason) on public.reports to authenticated;
grant insert (post_id, message) on public.appeals to authenticated;
grant insert (item_type, item_id), delete on public.saved_items to authenticated;
grant update (avatar, country) on public.profiles to authenticated;

-- Admin content editing (RLS additionally requires is_admin(), i.e. aal2).
grant insert, update, delete on public.organizations, public.articles,
                                public.settings, public.danger_phrases to authenticated;
grant usage on sequence public.danger_phrases_id_seq to authenticated;

-- ─── Public view of aliases ─────────────────────────────────────────────────
-- Runs with the owner's rights on purpose: it exposes only alias and avatar,
-- never role, trust, strikes or timestamps.
create view public.public_profiles with (security_invoker = false) as
  select id, alias, avatar from public.profiles;
grant select on public.public_profiles to anon, authenticated;

-- ─── RLS policies ───────────────────────────────────────────────────────────
-- profiles
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- posts: published, or your own (not deleted by you), or staff
create policy posts_select on public.posts for select to anon, authenticated
  using (
    status = 'published'
    or (author_id = (select auth.uid()) and author_deleted_at is null)
    or (select public.is_staff())
  );
-- The BEFORE trigger sets author_id; the check runs after it.
create policy posts_insert on public.posts for insert to authenticated
  with check (author_id = (select auth.uid()));

-- reports: staff read; members insert (trigger validates the target)
create policy reports_select on public.reports for select to authenticated
  using ((select public.is_staff()));
create policy reports_insert on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));

-- appeals: own or staff; insert only for your own removed post (one per post: unique)
create policy appeals_select on public.appeals for select to authenticated
  using (author_id = (select auth.uid()) or (select public.is_staff()));
create policy appeals_insert on public.appeals for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1 from public.posts p
      where p.id = post_id and p.author_id = (select auth.uid())
        and p.status = 'removed' and p.author_deleted_at is null
    )
  );

-- organizations / articles: published for everyone; staff see drafts; admin writes
create policy orgs_select on public.organizations for select to anon, authenticated
  using (published or (select public.is_staff()));
create policy orgs_admin_insert on public.organizations for insert to authenticated
  with check ((select public.is_admin()));
create policy orgs_admin_update on public.organizations for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy orgs_admin_delete on public.organizations for delete to authenticated
  using ((select public.is_admin()));

create policy articles_select on public.articles for select to anon, authenticated
  using (published or (select public.is_staff()));
create policy articles_admin_insert on public.articles for insert to authenticated
  with check ((select public.is_admin()));
create policy articles_admin_update on public.articles for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy articles_admin_delete on public.articles for delete to authenticated
  using ((select public.is_admin()));

-- saved_items: your own only
alter table public.saved_items alter column member_id set default auth.uid();
create policy saved_select on public.saved_items for select to authenticated
  using (member_id = (select auth.uid()));
create policy saved_insert on public.saved_items for insert to authenticated
  with check (member_id = (select auth.uid()));
create policy saved_delete on public.saved_items for delete to authenticated
  using (member_id = (select auth.uid()));

-- audit_log: admin reads; nobody writes directly (staff functions only, Day 3)
create policy audit_select on public.audit_log for select to authenticated
  using ((select public.is_admin()));

-- settings / danger_phrases: staff read; admin writes
create policy settings_select on public.settings for select to authenticated
  using ((select public.is_staff()));
create policy settings_admin_insert on public.settings for insert to authenticated
  with check ((select public.is_admin()));
create policy settings_admin_update on public.settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy settings_admin_delete on public.settings for delete to authenticated
  using ((select public.is_admin()));

create policy phrases_select on public.danger_phrases for select to authenticated
  using ((select public.is_staff()));
create policy phrases_admin_insert on public.danger_phrases for insert to authenticated
  with check ((select public.is_admin()));
create policy phrases_admin_update on public.danger_phrases for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy phrases_admin_delete on public.danger_phrases for delete to authenticated
  using ((select public.is_admin()));

-- ─── Helpers ────────────────────────────────────────────────────────────────
create function public.setting_int(p_key text, p_default int) returns int
language sql stable security definer set search_path = '' as $$
  select coalesce((select (value #>> '{}')::int from public.settings where key = p_key), p_default);
$$;

create function public.rate_limit(p_name text, p_default int) returns int
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select (value ->> p_name)::int from public.settings where key = 'rate_limits'),
    p_default
  );
$$;

-- Urgent-disclosure check (MOD-7): any phrase from any language, case-insensitive.
create function public.matches_danger_phrase(p_body text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.danger_phrases d
    where strpos(lower(p_body), lower(d.phrase)) > 0
  );
$$;

-- ─── New auth user → profile with a random alias (ID-1) ─────────────────────
-- Runs for every auth user (members and staff). Role is always 'member';
-- only an admin function can promote someone (Day 3).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_avatar public.avatar_kind;
  v_alias  text;
  v_try    int := 0;
begin
  v_avatar := case when new.raw_user_meta_data ->> 'avatar' = 'mya' then 'mya' else 'linh' end;
  loop
    v_try := v_try + 1;
    v_alias := initcap(v_avatar::text) || ' #'
      || case when v_try <= 20 then lpad(floor(random() * 10000)::int::text, 4, '0')
              else lpad(floor(random() * 1000000)::int::text, 6, '0') end;
    exit when not exists (select 1 from public.profiles where alias = v_alias);
    if v_try > 40 then raise exception 'could not allocate alias'; end if;
  end loop;

  insert into public.profiles (id, alias, avatar) values (new.id, v_alias, v_avatar);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── posts_before_insert (MOD-1, MOD-7, NFR-7) ──────────────────────────────
-- For members, nothing the client sends about status, author or flags is trusted.
-- Error codes (HV001…) are mapped to friendly messages in the app.
create function public.posts_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_profile public.profiles;
  v_parent  public.posts;
  v_recent  int;
  v_limit   int;
begin
  -- Seeding through SQL or the server's service role keeps the supplied values.
  if coalesce((select auth.jwt() ->> 'role'), '') <> 'authenticated' then
    return new;
  end if;

  select * into v_profile from public.profiles where id = (select auth.uid());
  if not found then
    raise exception 'no profile' using errcode = 'HV001';
  end if;
  if v_profile.suspended_at is not null then
    raise exception 'suspended' using errcode = 'HV002';
  end if;

  if new.parent_id is not null then
    select * into v_parent from public.posts where id = new.parent_id;
    if not found or v_parent.status <> 'published' or v_parent.parent_id is not null then
      raise exception 'cannot reply here' using errcode = 'HV003';
    end if;
    new.tag := null;
  end if;

  -- Rate limit per member and hour.
  select count(*) into v_recent from public.posts
   where author_id = v_profile.id
     and created_at > now() - interval '1 hour'
     and (parent_id is null) = (new.parent_id is null);
  v_limit := case when new.parent_id is null
                  then public.rate_limit('posts_per_hour', 5)
                  else public.rate_limit('replies_per_hour', 20) end;
  if v_recent >= v_limit then
    raise exception 'rate limited' using errcode = 'HV004';
  end if;

  new.id                := gen_random_uuid();
  new.author_id         := v_profile.id;
  new.urgent            := public.matches_danger_phrase(new.body);
  new.report_count      := 0;
  new.reject_reason     := null;
  new.moderated_by      := null;
  new.moderated_at      := null;
  new.author_deleted_at := null;
  new.created_at        := now();

  -- Trusted members and staff publish directly. Urgent disclosures are always
  -- held for a moderator, so a person in danger is seen by staff first.
  if not new.urgent and (v_profile.trust = 'trusted' or v_profile.role <> 'member') then
    new.status := 'published';
    new.published_at := now();
  else
    new.status := 'pending';
    new.published_at := null;
  end if;

  return new;
end;
$$;

create trigger posts_before_insert
  before insert on public.posts
  for each row execute function public.posts_before_insert();

-- ─── reports_before_insert / reports_after_insert (SS-6, MOD-2) ─────────────
create function public.reports_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_post   public.posts;
  v_recent int;
begin
  if coalesce((select auth.jwt() ->> 'role'), '') <> 'authenticated' then
    return new;
  end if;

  new.reporter_id := (select auth.uid());
  new.created_at  := now();

  if exists (select 1 from public.profiles where id = new.reporter_id and suspended_at is not null) then
    raise exception 'suspended' using errcode = 'HV002';
  end if;

  select * into v_post from public.posts where id = new.post_id;
  if not found or v_post.status <> 'published' then
    raise exception 'cannot report this' using errcode = 'HV005';
  end if;
  if v_post.author_id = new.reporter_id then
    raise exception 'own post' using errcode = 'HV006';
  end if;

  select count(*) into v_recent from public.reports
   where reporter_id = new.reporter_id and created_at > now() - interval '1 hour';
  if v_recent >= public.rate_limit('reports_per_hour', 20) then
    raise exception 'rate limited' using errcode = 'HV004';
  end if;

  return new;
end;
$$;

create trigger reports_before_insert
  before insert on public.reports
  for each row execute function public.reports_before_insert();

create function public.reports_after_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.posts
     set report_count = report_count + 1,
         status = case
           when status = 'published'
                and report_count + 1 >= public.setting_int('report_threshold', 3)
           then 'hidden'::public.post_status
           else status end
   where id = new.post_id;
  return new;
end;
$$;

create trigger reports_after_insert
  after insert on public.reports
  for each row execute function public.reports_after_insert();

-- ─── Member functions ───────────────────────────────────────────────────────
-- SS-7: delete your own post or reply. Soft-removed for moderation history,
-- hidden from everyone but staff, and purged after 30 days.
create function public.delete_my_post(p_post_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.posts
     set author_deleted_at = now(),
         status = 'removed'
   where id = p_post_id
     and author_id = (select auth.uid())
     and author_deleted_at is null;
  if not found then
    raise exception 'not found' using errcode = 'HV007';
  end if;
  -- Replies to a deleted post go with it.
  update public.posts
     set status = 'removed'
   where parent_id = p_post_id and status <> 'removed';
end;
$$;

-- Lets sign-up check the global limit without exposing profiles.
create function public.signups_last_hour() returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.profiles where created_at > now() - interval '1 hour';
$$;

-- Functions are callable by nobody unless granted.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_staff(), public.is_admin() to anon, authenticated;
grant execute on function public.delete_my_post(uuid) to authenticated;
grant execute on function public.signups_last_hour() to service_role;

-- ─── Urgent-disclosure phrases (MOD-7) ──────────────────────────────────────
-- Substring match, so keep phrases specific. A false positive only puts a post
-- at the top of the queue and shows the author the Emergency sheet; it is never
-- treated as a violation. VI and MY lists need native-speaker review.
insert into public.danger_phrases (lang, phrase) values
  ('en', 'kill me'), ('en', 'kill myself'), ('en', 'going to kill'), ('en', 'want to die'),
  ('en', 'in danger'), ('en', 'not safe at home'), ('en', 'hurt me'), ('en', 'hits me'),
  ('en', 'beat me'), ('en', 'locked me in'), ('en', 'took my passport'), ('en', 'suicide'),
  ('en', 'end my life'), ('en', 'help me now'),
  ('vi', 'giết tôi'), ('vi', 'giết mình'), ('vi', 'tự tử'), ('vi', 'muốn chết'),
  ('vi', 'đang gặp nguy hiểm'), ('vi', 'không an toàn ở nhà'), ('vi', 'đánh tôi'),
  ('vi', 'đánh mình'), ('vi', 'nhốt tôi'), ('vi', 'lấy hộ chiếu'), ('vi', 'cứu tôi'),
  ('vi', 'kết thúc cuộc đời'),
  ('my', 'သတ်မယ်'), ('my', 'သေချင်'), ('my', 'ကိုယ့်ကိုယ်ကိုသတ်'), ('my', 'အန္တရာယ်ရှိ'),
  ('my', 'ရိုက်နှက်'), ('my', 'အိမ်မှာမလုံခြုံ'), ('my', 'ပိတ်လှောင်'), ('my', 'ပတ်စ်ပို့'),
  ('my', 'ကယ်ပါ');
