-- HerVoice · migration 5: saving, account deletion, retention (HUB-4, LRN-2, ME-3, DATA-3)

-- ─── Saved items: only real, published entries ──────────────────────────────
create function public.saved_items_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.item_type = 'org' and not exists (
    select 1 from public.organizations where id = new.item_id and published
  ) or new.item_type = 'article' and not exists (
    select 1 from public.articles where id = new.item_id and published
  ) then
    raise exception 'item not found' using errcode = 'HV008';
  end if;
  return new;
end $$;

create trigger saved_items_before_insert before insert on public.saved_items
  for each row execute function public.saved_items_before_insert();

-- Deleting an entry removes it from everyone's saved list.
create function public.saved_items_cleanup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.saved_items
   where item_id = old.id
     and item_type = (case when tg_table_name = 'organizations' then 'org' else 'article' end)::public.saved_kind;
  return old;
end $$;

create trigger organizations_saved_cleanup after delete on public.organizations
  for each row execute function public.saved_items_cleanup();
create trigger articles_saved_cleanup after delete on public.articles
  for each row execute function public.saved_items_cleanup();

-- ─── Activity: last_seen_at drives the 12-month inactivity purge ────────────
-- Writes at most once a day per member, so calling it on every visit is cheap.
create function public.touch_last_seen() returns void
language sql security definer set search_path = '' as $$
  update public.profiles
     set last_seen_at = now()
   where id = (select auth.uid())
     and last_seen_at < now() - interval '1 day';
$$;

-- ─── Delete account (ME-3) ──────────────────────────────────────────────────
-- The server action checks the recovery phrase first. Here: either delete the
-- member's posts (default) or keep them as "Former member" (author_id null),
-- then delete the auth user. That cascades to the profile, saved items,
-- reports, appeals and the recovery hash (the auth password). Staff accounts
-- must be demoted by an admin first, so a staff login can't erase itself.
create function public.delete_account(p_keep_posts boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then raise exception 'not signed in' using errcode = 'HV001'; end if;
  if exists (select 1 from public.profiles where id = v_uid and role <> 'member') then
    raise exception 'staff accounts are removed by an admin' using errcode = 'HV009';
  end if;

  if p_keep_posts then
    -- Unfinished items (pending, hidden, own-deleted) go anyway: only what
    -- the community already saw is kept.
    delete from public.posts where author_id = v_uid and status <> 'published';
    update public.posts set author_id = null where author_id = v_uid;
  else
    delete from public.posts where author_id = v_uid;
  end if;

  delete from auth.users where id = v_uid;
end $$;

-- ─── Nightly purge (DATA-3) ─────────────────────────────────────────────────
create function public.purge_expired() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_posts int;
  v_members int;
  v_audit int;
begin
  -- Removed content (moderator removal, private urgent, own deletion) after
  -- 30 days, unless an appeal is still open.
  delete from public.posts p
   where p.status = 'removed'
     and greatest(coalesce(p.moderated_at, p.created_at), coalesce(p.author_deleted_at, p.created_at))
         < now() - interval '30 days'
     and not exists (select 1 from public.appeals a where a.post_id = p.id and a.status = 'open');
  get diagnostics v_posts = row_count;

  -- Members inactive for 12 months. Their published posts stay as "Former member".
  delete from auth.users u
   using public.profiles pr
   where pr.id = u.id and pr.role = 'member' and pr.last_seen_at < now() - interval '12 months';
  get diagnostics v_members = row_count;

  delete from public.audit_log where created_at < now() - interval '12 months';
  get diagnostics v_audit = row_count;

  -- Saved items whose entry no longer exists (safety net for the cleanup triggers).
  delete from public.saved_items s
   where (s.item_type = 'org' and not exists (select 1 from public.organizations o where o.id = s.item_id))
      or (s.item_type = 'article' and not exists (select 1 from public.articles a where a.id = s.item_id));

  insert into public.audit_log (staff_id, action, target_type, target_id, reason)
  values (null, 'system_purge', 'system', 'nightly',
          format('posts=%s members=%s audit=%s', v_posts, v_members, v_audit));

  return jsonb_build_object('posts', v_posts, 'members', v_members, 'audit', v_audit);
end $$;

-- pg_cron is free on Supabase. 03:00 Indochina Time = 20:00 UTC.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('hervoice-nightly-purge', '0 20 * * *', $$select public.purge_expired()$$);

-- ─── Function access ────────────────────────────────────────────────────────
revoke execute on function
  public.saved_items_before_insert(), public.saved_items_cleanup(),
  public.touch_last_seen(), public.delete_account(boolean), public.purge_expired()
  from public, anon, authenticated;
grant execute on function public.touch_last_seen(), public.delete_account(boolean) to authenticated;
