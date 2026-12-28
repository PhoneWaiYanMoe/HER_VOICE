-- HerVoice · migration 6: the server (service role) may run the nightly purge
-- on demand, for tests and the demo reset script. Members and visitors still can't.
grant execute on function public.purge_expired() to service_role;
