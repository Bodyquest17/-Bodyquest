-- Additive candidate. Requires the reviewed v1 arena completion schema from #122.
-- Keep outside automatic migrations until catalog, rollout, and signed-account tests are reviewed.
begin;
set local lock_timeout = '4s';

alter table public.arena_sessions
  add column set_details jsonb,
  add constraint arena_sessions_set_details_array check (
    set_details is null or (
      pg_catalog.jsonb_typeof(set_details) = 'array'
      and pg_catalog.jsonb_array_length(set_details) = exercise_count
    )
  );

comment on column public.arena_sessions.set_details is
  'Owner-only observations. NULL means legacy summary; historical values must not be inferred.';

create function public.arena_complete_session_v2(
  p_exercises jsonb, p_idempotency uuid, p_expected_owner uuid
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  summary jsonb := '[]'::jsonb;
  details jsonb := '[]'::jsonb;
  exercise jsonb;
  row_data jsonb;
  sets jsonb;
  observation jsonb;
  slug text;
  seen text[] := array[]::text[];
  reps numeric;
  kg numeric;
  seconds numeric;
  last_kg numeric;
  set_count integer := 0;
  saved_session public.arena_sessions%rowtype;
begin
  if actor is null or p_expected_owner is distinct from actor then
    raise exception 'Workout account mismatch' using errcode = '42501';
  end if;
  if p_idempotency is null or p_exercises is null or
     pg_catalog.jsonb_typeof(p_exercises) is distinct from 'array' or
     pg_catalog.pg_column_size(p_exercises) > 400000 then
    raise exception 'Invalid workout payload' using errcode = '22023';
  end if;
  if pg_catalog.jsonb_array_length(p_exercises) not between 1 and 250 then
    raise exception 'Invalid number of exercises' using errcode = '22023';
  end if;

  for exercise in select value from pg_catalog.jsonb_array_elements(p_exercises) loop
    if pg_catalog.jsonb_typeof(exercise) is distinct from 'object' then
      raise exception 'Invalid exercise' using errcode = '22023';
    end if;
    slug := exercise->>'slug';
    if pg_catalog.jsonb_typeof(exercise->'slug') is distinct from 'string' or
       slug !~ '^[a-z0-9][a-z0-9-]{0,95}$' or slug = any(seen) or
       exercise - 'slug' - 'sets' <> '{}'::jsonb or
       pg_catalog.jsonb_typeof(exercise->'sets') is distinct from 'array' then
      raise exception 'Invalid exercise fields' using errcode = '22023';
    end if;
    seen := pg_catalog.array_append(seen,slug);
    if pg_catalog.jsonb_array_length(exercise->'sets') not between 1 and 20 then
      raise exception 'Invalid completed set count' using errcode = '22023';
    end if;
    sets := '[]'::jsonb;
    last_kg := null;
    for row_data in select value from pg_catalog.jsonb_array_elements(exercise->'sets') loop
      if pg_catalog.jsonb_typeof(row_data) is distinct from 'object' then
        raise exception 'Invalid set fields' using errcode = '22023';
      end if;
      if row_data - 'reps' - 'weight_kg' - 'seconds' <> '{}'::jsonb or
         (row_data ? 'reps' and pg_catalog.jsonb_typeof(row_data->'reps') not in ('number','null')) or
         (row_data ? 'weight_kg' and pg_catalog.jsonb_typeof(row_data->'weight_kg') not in ('number','null')) or
         (row_data ? 'seconds' and pg_catalog.jsonb_typeof(row_data->'seconds') not in ('number','null')) then
        raise exception 'Invalid set fields' using errcode = '22023';
      end if;
      reps := (row_data->>'reps')::numeric;
      kg := (row_data->>'weight_kg')::numeric;
      seconds := (row_data->>'seconds')::numeric;
      if (reps is not null and (reps not between 1 and 100 or reps <> pg_catalog.trunc(reps))) or
         (seconds is not null and (seconds not between 1 and 14400 or seconds <> pg_catalog.trunc(seconds))) or
         (kg is not null and (kg not between 0 and 1000 or pg_catalog.trunc(kg,2) <> kg)) then
        raise exception 'Invalid recorded set values' using errcode = '22023';
      end if;
      observation := pg_catalog.jsonb_strip_nulls(pg_catalog.jsonb_build_object(
        'reps',reps,'weight_kg',kg,'seconds',seconds
      ));
      sets := sets || pg_catalog.jsonb_build_array(observation);
      if kg is not null then last_kg := kg; end if;
      set_count := set_count + 1;
    end loop;
    details := details || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('slug',slug,'sets',sets));
    summary := summary || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
      'slug',slug,'sets',pg_catalog.jsonb_array_length(sets),'weight_kg',last_kg
    ));
  end loop;

  select s.* into saved_session from public.arena_sessions s
     where s.user_id=actor and s.attempt_id=p_idempotency;
  if not found then
    if not exists (
      select 1 from public.profiles p where p.id=actor and p.onboarding_done is true and p.level between 1 and 4
    ) then
      raise exception 'Arena completion not enabled for this account' using errcode = '42501';
    end if;
    insert into public.arena_sessions as s (user_id,attempt_id,exercise_count,exercise_summary,set_details)
      values (actor,p_idempotency,pg_catalog.jsonb_array_length(summary),summary,details)
      on conflict on constraint arena_sessions_once_per_attempt do nothing
      returning s.* into saved_session;
    if not found then
      select s.* into strict saved_session from public.arena_sessions s
        where s.user_id=actor and s.attempt_id=p_idempotency;
    end if;
  end if;
  if saved_session.set_details is null then
    raise exception 'Arena attempt was already saved as summary; retry original format' using errcode = '23505';
  end if;
  if saved_session.set_details is distinct from details then
    raise exception 'Workout attempt already saved with other set observations' using errcode = '23505';
  end if;

  return pg_catalog.jsonb_build_object(
    'saved',true, 'id',saved_session.id, 'session_id',saved_session.id,
    'attempt_id',saved_session.attempt_id, 'owner_id',saved_session.user_id,
    'completed_at',saved_session.completed_at, 'exercise_count',saved_session.exercise_count,
    'xp_awarded',saved_session.xp_awarded,'detail_version',2,'set_count',set_count
  );
end;
$$;
revoke all on function public.arena_complete_session_v2(jsonb,uuid,uuid) from public, anon, authenticated;
grant execute on function public.arena_complete_session_v2(jsonb,uuid,uuid) to authenticated;
commit;
