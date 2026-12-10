-- Synthetic staging contract ONLY. Never apply to an existing project.
begin;
create schema bq_arena_contract;
revoke all on schema bq_arena_contract from public, anon, authenticated;
grant usage on schema bq_arena_contract to authenticated;

create table bq_arena_contract.exercise_catalog (
  slug text primary key, mode text not null check (mode in ('strength','timed'))
);
-- Synthetic exercises; a real release must use the authoritative Arena catalog.
insert into bq_arena_contract.exercise_catalog values
  ('press','strength'),('row','strength'),('plank','timed');
revoke all on bq_arena_contract.exercise_catalog from public, anon, authenticated;

create table bq_arena_contract.completed_session (
  session_id uuid primary key default pg_catalog.gen_random_uuid(),
  owner_id uuid not null,
  attempt_id uuid not null,
  finalized_at timestamptz not null default pg_catalog.clock_timestamp(),
  payload jsonb not null,
  unique (owner_id, attempt_id)
);
alter table bq_arena_contract.completed_session enable row level security;
revoke all on bq_arena_contract.completed_session from public, anon, authenticated;
grant select on bq_arena_contract.completed_session to authenticated;
create policy completed_session_only_owner on bq_arena_contract.completed_session
  for select to authenticated using (owner_id = (select auth.uid()));
create index completed_session_history on bq_arena_contract.completed_session
  (owner_id, finalized_at desc, session_id desc);

-- The trusted identity is auth.uid(), never supplied by the caller.
-- The expected owner is a guard: an old local draft must not submit after an account switch.
create function bq_arena_contract.finalize(
  p_expected_owner uuid, p_attempt uuid, p_payload jsonb
) returns table (saved boolean, session_id uuid, attempt_id uuid, owner_id uuid, finalized_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  exercise jsonb;
  entry jsonb;
  slug text;
  kind text;
  visited text[] := array[]::text[];
  reps numeric;
  kg numeric;
  seconds numeric;
  saved_session bq_arena_contract.completed_session%rowtype;
begin
  if actor is null or actor is distinct from p_expected_owner then
    raise exception 'Workout account mismatch' using errcode = '42501';
  end if;
  if p_attempt is null or p_payload is null or
     pg_catalog.jsonb_typeof(p_payload) is distinct from 'array' or
     pg_catalog.pg_column_size(p_payload) > 200000 then
    raise exception 'Invalid workout payload' using errcode = '22023';
  end if;
  if pg_catalog.jsonb_array_length(p_payload) not between 1 and 250 then
    raise exception 'Invalid exercise count' using errcode = '22023';
  end if;
  for exercise in select value from pg_catalog.jsonb_array_elements(p_payload) loop
    if pg_catalog.jsonb_typeof(exercise) is distinct from 'object' then
      raise exception 'Invalid exercise' using errcode = '22023';
    end if;
    slug := exercise->>'slug';
    if slug is null or slug = any(visited) or exercise - 'slug' - 'sets' <> '{}'::jsonb or
       pg_catalog.jsonb_typeof(exercise->'sets') is distinct from 'array' then
      raise exception 'Invalid or duplicate exercise' using errcode = '22023';
    end if;
    if pg_catalog.jsonb_array_length(exercise->'sets') not between 1 and 20 then
      raise exception 'Invalid set count' using errcode = '22023';
    end if;
    select c.mode into kind from bq_arena_contract.exercise_catalog c where c.slug = slug;
    if kind is null then raise exception 'Unknown exercise' using errcode = '22023'; end if;
    visited := pg_catalog.array_append(visited, slug);
    for entry in select value from pg_catalog.jsonb_array_elements(exercise->'sets') loop
      if pg_catalog.jsonb_typeof(entry) is distinct from 'object' then
        raise exception 'Invalid set' using errcode = '22023';
      end if;
      if kind = 'timed' then
        if entry - 'seconds' <> '{}'::jsonb or
           pg_catalog.jsonb_typeof(entry->'seconds') is distinct from 'number' then
          raise exception 'Timed sets require recorded duration only' using errcode = '22023';
        end if;
        seconds := (entry->>'seconds')::numeric;
        if seconds <> pg_catalog.trunc(seconds) or seconds not between 1 and 14400 then
          raise exception 'Invalid seconds' using errcode = '22023';
        end if;
      else
        if entry - 'reps' - 'kg' <> '{}'::jsonb or
           pg_catalog.jsonb_typeof(entry->'reps') is distinct from 'number' or
           (entry ? 'kg' and pg_catalog.jsonb_typeof(entry->'kg') not in ('number','null')) then
          raise exception 'Invalid strength observation' using errcode = '22023';
        end if;
        reps := (entry->>'reps')::numeric;
        kg := (entry->>'kg')::numeric;
        if reps <> pg_catalog.trunc(reps) or reps not between 1 and 100 or
           (kg is not null and kg not between 0 and 1000) then
          raise exception 'Invalid reps or weight' using errcode = '22023';
        end if;
      end if;
    end loop;
  end loop;

  -- Unique owner/attempt arbitrates concurrent requests. Existing content is never overwritten.
  insert into bq_arena_contract.completed_session as target (owner_id, attempt_id, payload)
    values (actor,p_attempt,p_payload)
    on conflict on constraint completed_session_owner_id_attempt_id_key do nothing
    returning target.* into saved_session;
  if not found then
    select s.* into strict saved_session from bq_arena_contract.completed_session s
      where s.owner_id = actor and s.attempt_id = p_attempt;
    if saved_session.payload is distinct from p_payload then
      raise exception 'Attempt already finalized with other observations' using errcode = '23505';
    end if;
  end if;

  -- This fixture is independent of existing session/XP code. Never double-call both writers.
  return query select true, saved_session.session_id, saved_session.attempt_id,
    saved_session.owner_id, saved_session.finalized_at;
end;
$$;
revoke all on function bq_arena_contract.finalize(uuid,uuid,jsonb) from public, anon, authenticated;
grant execute on function bq_arena_contract.finalize(uuid,uuid,jsonb) to authenticated;
commit;
