-- Only run in an explicitly verified BodyQuest Supabase project.
-- Read-only catalog checks: no member rows, proof names, secrets, or mutations.
begin transaction read only;

with required(signature) as (values
  ('public.is_bodyquest_admin()'), ('public.get_today_missions()'),
  ('public.submit_mission_proof(uuid,text)'), ('public.get_pending_mission_proofs()'),
  ('public.get_my_rejection_notes()'), ('public.bq_my_premium_status()'),
  ('public.bq_redeem_premium_code(text)'), ('public.arena_has_access()'),
  ('public.arena_complete_session(jsonb,uuid)')
)
select signature, to_regprocedure(signature) is not null as present,
  case when to_regprocedure(signature) is not null
    then pg_get_function_result(to_regprocedure(signature)) end as result_type
from required order by signature;

select n.nspname as schema_name, c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where (n.nspname,c.relname) in (('public','profiles'),('public','daily_missions'),
  ('public','arena_sessions'),('public','user_achievements'),('storage','objects'))
order by 1,2;

-- Any granted XP/level/streak column requires a deployment stop and manual review.
select grantee, column_name, privilege_type
from information_schema.column_privileges
where table_schema='public' and table_name='profiles' and privilege_type='UPDATE'
  and grantee in ('anon','authenticated','PUBLIC')
  and column_name in ('level','total_xp','streak','current_streak','longest_streak')
order by 1,2;

select id, not public as private, file_size_limit, allowed_mime_types
from storage.buckets where id in ('mission-proofs','progress-photos') order by id;

select schemaname, tablename, policyname, roles, cmd
from pg_policies
where (schemaname,tablename) in (('public','profiles'),('public','daily_missions'),
  ('public','arena_sessions'),('storage','objects')) order by 1,2,3;

rollback;
