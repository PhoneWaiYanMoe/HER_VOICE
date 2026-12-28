-- HerVoice · migration 4: staff actions, strikes, appeals, audit (MOD-3…8)
-- Every staff action is a SECURITY DEFINER function that checks the caller's
-- role, makes the change and writes audit_log in the same transaction, so an
-- action can never happen without being logged. The log holds ids and short
-- reasons only, never content text.

-- ─── Extra state ────────────────────────────────────────────────────────────
alter table public.posts
  add column kept_private  boolean not null default false, -- urgent post handled privately (never a violation)
  add column escalated_at  timestamptz,                    -- moderator asked an admin to look
  add column strike_issued boolean not null default false; -- removal came with a strike (undone if appeal wins)

alter table public.appeals add column resolution_note text check (char_length(resolution_note) <= 300);

-- Queue lookups
create index posts_status_idx on public.posts (status) where status in ('pending', 'hidden');

-- Appeals: only for a moderator's removal, never for a private urgent post or your own deletion.
drop policy appeals_insert on public.appeals;
create policy appeals_insert on public.appeals for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1 from public.posts p
      where p.id = post_id and p.author_id = (select auth.uid())
        and p.status = 'removed' and p.author_deleted_at is null and not p.kept_private
    )
  );

-- ─── Audit helper (internal) ────────────────────────────────────────────────
create function public.audit(p_action text, p_target_type text, p_target_id text, p_reason text default null)
returns void language sql security definer set search_path = '' as $$
  insert into public.audit_log (staff_id, action, target_type, target_id, reason)
  values ((select auth.uid()), p_action, p_target_type, p_target_id, left(p_reason, 300));
$$;

create function public.require_staff() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'staff only' using errcode = 'HV100'; end if;
end;
$$;

create function public.require_admin() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admin with 2FA only' using errcode = 'HV101'; end if;
end;
$$;

-- Locks a post for a moderation decision and checks its current status.
create function public.post_for_decision(p_post_id uuid, p_allowed public.post_status[])
returns public.posts language plpgsql security definer set search_path = '' as $$
declare v public.posts;
begin
  select * into v from public.posts where id = p_post_id and author_deleted_at is null for update;
  if not found then raise exception 'not found' using errcode = 'HV007'; end if;
  if not (v.status = any (p_allowed)) then
    raise exception 'already decided' using errcode = 'HV102';
  end if;
  return v;
end;
$$;

-- ─── Strikes (MOD-5) ────────────────────────────────────────────────────────
-- 1: content removed with a reason · 2: back to pre-moderation · 3: suspended.
create function public.apply_strike(p_member uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_strikes int;
begin
  update public.profiles
     set strikes = strikes + 1
   where id = p_member and role = 'member'
  returning strikes into v_strikes;
  if v_strikes is null then return; end if; -- staff or deleted author: no strike

  if v_strikes >= 2 then
    update public.profiles set trust = 'new', approved_count = 0 where id = p_member;
  end if;
  if v_strikes >= 3 then
    update public.profiles set suspended_at = coalesce(suspended_at, now()) where id = p_member;
    perform public.audit('suspend', 'profile', p_member::text, 'third strike');
  end if;
  perform public.audit('strike', 'profile', p_member::text, p_reason);
end;
$$;

-- ─── Moderator actions (MOD-4) ──────────────────────────────────────────────
create function public.mod_approve(p_post_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v public.posts;
  v_count int;
begin
  perform public.require_staff();
  v := public.post_for_decision(p_post_id, array['pending']::public.post_status[]);

  update public.posts
     set status = 'published', published_at = coalesce(published_at, now()),
         moderated_by = (select auth.uid()), moderated_at = now(), escalated_at = null
   where id = p_post_id;

  -- MOD-1: the author earns trust with approved items (not while they carry 2+ strikes).
  update public.profiles
     set approved_count = approved_count + 1
   where id = v.author_id
  returning approved_count into v_count;
  if v_count is not null and v_count >= public.setting_int('trust_threshold', 3) then
    update public.profiles set trust = 'trusted'
     where id = v.author_id and trust = 'new' and strikes < 2;
  end if;

  perform public.audit('approve', 'post', p_post_id::text);
end;
$$;

create function public.mod_reject(p_post_id uuid, p_reason public.reject_reason, p_strike boolean default false)
returns void language plpgsql security definer set search_path = '' as $$
declare v public.posts;
begin
  perform public.require_staff();
  v := public.post_for_decision(p_post_id, array['pending', 'hidden', 'published']::public.post_status[]);
  if v.urgent and p_strike then
    raise exception 'urgent disclosures are never violations' using errcode = 'HV103';
  end if;

  update public.posts
     set status = 'removed', reject_reason = p_reason, strike_issued = p_strike,
         moderated_by = (select auth.uid()), moderated_at = now(), escalated_at = null
   where id = p_post_id;

  perform public.audit(case when p_strike then 'remove_strike' else 'reject' end, 'post', p_post_id::text, p_reason::text);
  if p_strike and v.author_id is not null then
    perform public.apply_strike(v.author_id, p_reason::text);
  end if;
end;
$$;

create function public.mod_hide(p_post_id uuid, p_reason text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_staff();
  perform public.post_for_decision(p_post_id, array['published']::public.post_status[]);
  update public.posts
     set status = 'hidden', moderated_by = (select auth.uid()), moderated_at = now()
   where id = p_post_id;
  perform public.audit('hide', 'post', p_post_id::text, p_reason);
end;
$$;

-- Restoring a reported post resets its counter, so earlier reporters (who can't
-- report twice) don't count against it again.
create function public.mod_restore(p_post_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_staff();
  perform public.post_for_decision(p_post_id, array['hidden']::public.post_status[]);
  update public.posts
     set status = 'published', report_count = 0, published_at = coalesce(published_at, now()),
         moderated_by = (select auth.uid()), moderated_at = now(), escalated_at = null
   where id = p_post_id;
  perform public.audit('restore', 'post', p_post_id::text);
end;
$$;

-- MOD-7: an urgent post can be kept off the feed without it being a violation.
-- The author sees a supportive note with links to help, not a removal reason.
create function public.mod_keep_private(p_post_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_staff();
  perform public.post_for_decision(p_post_id, array['pending', 'hidden']::public.post_status[]);
  update public.posts
     set status = 'removed', kept_private = true, reject_reason = null,
         moderated_by = (select auth.uid()), moderated_at = now(), escalated_at = null
   where id = p_post_id;
  perform public.audit('keep_private', 'post', p_post_id::text);
end;
$$;

create function public.mod_escalate(p_post_id uuid, p_reason text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_staff();
  perform public.post_for_decision(p_post_id, array['pending', 'hidden']::public.post_status[]);
  update public.posts set escalated_at = now() where id = p_post_id;
  perform public.audit('escalate', 'post', p_post_id::text, p_reason);
end;
$$;

-- A severe violation can suspend an alias straight away (MOD-5).
create function public.mod_suspend(p_member uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_staff();
  update public.profiles set suspended_at = now()
   where id = p_member and role = 'member' and suspended_at is null;
  if not found then raise exception 'not found' using errcode = 'HV007'; end if;
  perform public.audit('suspend', 'profile', p_member::text, p_reason);
end;
$$;

create function public.mod_unsuspend(p_member uuid, p_reason text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_staff();
  update public.profiles set suspended_at = null
   where id = p_member and suspended_at is not null;
  if not found then raise exception 'not found' using errcode = 'HV007'; end if;
  perform public.audit('unsuspend', 'profile', p_member::text, p_reason);
end;
$$;

-- ─── Admin actions ──────────────────────────────────────────────────────────
-- MOD-6: an admin upholds or overturns an appeal. Overturning republishes the
-- post and takes back the strike that came with it.
create function public.admin_resolve_appeal(p_appeal_id uuid, p_overturn boolean, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_appeal public.appeals;
  v_post   public.posts;
begin
  perform public.require_admin();
  select * into v_appeal from public.appeals where id = p_appeal_id and status = 'open' for update;
  if not found then raise exception 'not found' using errcode = 'HV007'; end if;

  update public.appeals
     set status = case when p_overturn then 'overturned'::public.appeal_status else 'upheld'::public.appeal_status end,
         resolved_by = (select auth.uid()), resolved_at = now(), resolution_note = left(p_note, 300)
   where id = p_appeal_id;

  if p_overturn then
    select * into v_post from public.posts where id = v_appeal.post_id for update;
    update public.posts
       set status = 'published', reject_reason = null, strike_issued = false,
           published_at = coalesce(published_at, now()), moderated_by = (select auth.uid()), moderated_at = now()
     where id = v_appeal.post_id;
    if v_post.strike_issued then
      update public.profiles
         set strikes = greatest(strikes - 1, 0),
             suspended_at = case when strikes - 1 < 3 then null else suspended_at end
       where id = v_post.author_id;
    end if;
  end if;

  perform public.audit(case when p_overturn then 'appeal_overturn' else 'appeal_uphold' end,
                       'appeal', p_appeal_id::text, p_note);
end;
$$;

-- Admins change staff roles. You can't change your own role (no accidental lock-out).
create function public.admin_set_role(p_profile_id uuid, p_role public.app_role) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin();
  if p_profile_id = (select auth.uid()) then
    raise exception 'cannot change your own role' using errcode = 'HV104';
  end if;
  update public.profiles set role = p_role, trust = 'trusted' where id = p_profile_id;
  if not found then raise exception 'not found' using errcode = 'HV007'; end if;
  perform public.audit('set_role', 'profile', p_profile_id::text, p_role::text);
end;
$$;

-- Content tables are edited directly by admins (RLS: is_admin). This trigger
-- logs each change in the same transaction.
create function public.audit_content_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_id text;
begin
  if (select auth.uid()) is null then -- seed scripts and migrations
    return coalesce(new, old);
  end if;
  -- settings are keyed by "key", the other tables by "id".
  v_id := coalesce(to_jsonb(new) ->> 'id', to_jsonb(new) ->> 'key', to_jsonb(old) ->> 'id', to_jsonb(old) ->> 'key');
  perform public.audit(lower(tg_op), tg_table_name, v_id);
  return coalesce(new, old);
end;
$$;

create trigger organizations_audit after insert or update or delete on public.organizations
  for each row execute function public.audit_content_change();
create trigger articles_audit after insert or update or delete on public.articles
  for each row execute function public.audit_content_change();
create trigger settings_audit after insert or update or delete on public.settings
  for each row execute function public.audit_content_change();
create trigger danger_phrases_audit after insert or update or delete on public.danger_phrases
  for each row execute function public.audit_content_change();

-- updated_at on content
create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end;
$$;
create trigger organizations_touch before update on public.organizations
  for each row execute function public.touch_updated_at();
create trigger articles_touch before update on public.articles
  for each row execute function public.touch_updated_at();

-- ─── Queue counts for the staff sidebar ─────────────────────────────────────
create function public.staff_counts() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_staff();
  return jsonb_build_object(
    'queue',   (select count(*) from public.posts where status in ('pending', 'hidden') and author_deleted_at is null),
    'urgent',  (select count(*) from public.posts where status in ('pending', 'hidden') and urgent and author_deleted_at is null),
    'pending', (select count(*) from public.posts where status = 'pending' and author_deleted_at is null),
    'hidden',  (select count(*) from public.posts where status = 'hidden' and author_deleted_at is null),
    'appeals', (select count(*) from public.appeals where status = 'open')
  );
end;
$$;

-- ─── Execute rights ─────────────────────────────────────────────────────────
revoke execute on function
  public.audit(text, text, text, text), public.require_staff(), public.require_admin(),
  public.post_for_decision(uuid, public.post_status[]), public.apply_strike(uuid, text),
  public.audit_content_change(), public.touch_updated_at()
  from public, anon, authenticated;

revoke execute on function
  public.mod_approve(uuid), public.mod_reject(uuid, public.reject_reason, boolean),
  public.mod_hide(uuid, text), public.mod_restore(uuid), public.mod_keep_private(uuid),
  public.mod_escalate(uuid, text), public.mod_suspend(uuid, text), public.mod_unsuspend(uuid, text),
  public.admin_resolve_appeal(uuid, boolean, text), public.admin_set_role(uuid, public.app_role),
  public.staff_counts()
  from public, anon;

-- Signed-in users may call them; each function checks the role itself.
grant execute on function
  public.mod_approve(uuid), public.mod_reject(uuid, public.reject_reason, boolean),
  public.mod_hide(uuid, text), public.mod_restore(uuid), public.mod_keep_private(uuid),
  public.mod_escalate(uuid, text), public.mod_suspend(uuid, text), public.mod_unsuspend(uuid, text),
  public.admin_resolve_appeal(uuid, boolean, text), public.admin_set_role(uuid, public.app_role),
  public.staff_counts()
  to authenticated;
