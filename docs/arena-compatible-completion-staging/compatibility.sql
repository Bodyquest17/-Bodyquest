-- Release candidate; intentionally outside supabase/migrations until exact BodyQuest staging sign-off.
-- Add-only. Does not read member records at install or create, modify, or grant any XP.
begin;

create table public.arena_sessions (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  attempt_id uuid not null,
  completed_at timestamptz not null default pg_catalog.clock_timestamp(),
  exercise_count integer not null check (exercise_count between 1 and 250),
  exercise_summary jsonb not null,
  xp_awarded integer not null default 0 check (xp_awarded = 0),
  constraint arena_sessions_once_per_attempt unique (user_id,attempt_id)
);
alter table public.arena_sessions enable row level security;
revoke all on table public.arena_sessions from public, anon, authenticated;
grant select on table public.arena_sessions to authenticated;
create policy arena_sessions_owner_history on public.arena_sessions for select to authenticated
  using (user_id = (select auth.uid()));
create index arena_sessions_user_recent on public.arena_sessions(user_id, completed_at desc, id desc);

-- The optional expected owner protects queued client retries following a session switch;
-- auth.uid() is always authoritative. Legacy clients can still pass only the first two arguments.
create function public.arena_complete_session(
  p_exercises jsonb, p_idempotency uuid, p_expected_owner uuid default null
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  summary jsonb := '[]'::jsonb;
  entry jsonb;
  slug text;
  seen text[] := array[]::text[];
  n numeric;
  kg numeric;
  result public.arena_sessions%rowtype;
begin
  if actor is null or (p_expected_owner is not null and p_expected_owner <> actor) then
    raise exception 'Workout account mismatch' using errcode = '42501';
  end if;
  if p_idempotency is null or p_exercises is null or
     pg_catalog.jsonb_typeof(p_exercises) is distinct from 'array' or
     pg_catalog.pg_column_size(p_exercises) > 65536 then
    raise exception 'Invalid workout payload' using errcode = '22023';
  end if;
  if pg_catalog.jsonb_array_length(p_exercises) not between 1 and 250 then
    raise exception 'Invalid number of exercises' using errcode = '22023';
  end if;
  for entry in select value from pg_catalog.jsonb_array_elements(p_exercises) loop
    if pg_catalog.jsonb_typeof(entry) is distinct from 'object' then
      raise exception 'Invalid exercise' using errcode = '22023';
    end if;
    slug := entry->>'slug';
    if pg_catalog.jsonb_typeof(entry->'slug') is distinct from 'string' or
       slug !~ '^[a-z0-9][a-z0-9-]{0,95}$' or slug = any(seen) or
       entry - 'slug' - 'sets' - 'weight_kg' <> '{}'::jsonb or
       pg_catalog.jsonb_typeof(entry->'sets') is distinct from 'number' or
       (entry ? 'weight_kg' and pg_catalog.jsonb_typeof(entry->'weight_kg') not in ('number','null')) then
      raise exception 'Invalid exercise fields' using errcode = '22023';
    end if;
    seen := pg_catalog.array_append(seen,slug);
    n := (entry->>'sets')::numeric;
    kg := (entry->>'weight_kg')::numeric;
    if n <> pg_catalog.trunc(n) or n not between 0 and 20 or
       (kg is not null and (kg not between 0 and 1000 or pg_catalog.trunc(kg,2) <> kg)) then
      raise exception 'Invalid completed set count or exercise weight' using errcode = '22023';
    end if;
    -- The existing browser sends selected exercises with 0 sets; those are not completed.
    if n > 0 then
      summary := summary || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
        'slug',slug,'sets',n,'weight_kg',kg
      ));
    end if;
  end loop;
  if pg_catalog.jsonb_array_length(summary) = 0 then
    raise exception 'No completed sets' using errcode = '22023';
  end if;

  select s.* into result from public.arena_sessions s
    where s.user_id=actor and s.attempt_id=p_idempotency;
  if not found then
    -- Mirror the existing Arena free gate (profile level <5). Do not grant or infer premium
    -- access: arena_has_access is absent and the paid entitlement has not been verified.
    if not exists (
      select 1 from public.profiles p where p.id=actor and p.onboarding_done is true and p.level between 1 and 4
    ) then
      raise exception 'Arena completion not enabled for this account' using errcode = '42501';
    end if;
    insert into public.arena_sessions as s (user_id,attempt_id,exercise_count,exercise_summary)
      values (actor,p_idempotency,pg_catalog.jsonb_array_length(summary),summary)
      on conflict on constraint arena_sessions_once_per_attempt do nothing
      returning s.* into result;
    if not found then
      select s.* into strict result from public.arena_sessions s
        where s.user_id=actor and s.attempt_id=p_idempotency;
    end if;
  end if;
  if result.exercise_summary is distinct from summary then
    raise exception 'Workout attempt already saved with other content' using errcode = '23505';
  end if;
  return pg_catalog.jsonb_build_object(
    'saved',true, 'id',result.id, 'session_id',result.id,
    'attempt_id',result.attempt_id, 'owner_id',result.user_id,
    'completed_at',result.completed_at, 'exercise_count',result.exercise_count,
    'xp_awarded',result.xp_awarded
  );
end;
$$;
revoke all on function public.arena_complete_session(jsonb,uuid,uuid) from public, anon, authenticated;
grant execute on function public.arena_complete_session(jsonb,uuid,uuid) to authenticated;
commit;
