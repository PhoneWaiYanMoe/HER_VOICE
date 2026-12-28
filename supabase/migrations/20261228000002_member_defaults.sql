-- HerVoice · migration 3: column defaults for member-written rows.
-- The triggers and RLS still force these to the caller's id; the defaults just
-- mean clients never have to (or get to) send them.
alter table public.reports alter column reporter_id set default auth.uid();
alter table public.appeals alter column author_id set default auth.uid();
