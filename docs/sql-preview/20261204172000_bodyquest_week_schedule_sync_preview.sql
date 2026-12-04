-- Draft only. Keep the existing personal planner, profiles, missions, XP and all unrelated tables unchanged.
begin;

create schema bq_week_schedule_private;
revoke all on schema bq_week_schedule_private from public, anon, authenticated;
grant usage on schema bq_week_schedule_private to authenticated;

create function bq_week_schedule_private.valid_week(payload jsonb)
returns boolean language plpgsql immutable strict security invoker set search_path = '' as $$
declare
  slot jsonb;
  kind text;
  clock_time text;
begin
  if pg_catalog.jsonb_typeof(payload) is distinct from 'array' then return false; end if;
  if pg_catalog.jsonb_array_length(payload) <> 7 then return false; end if;
  for slot in select value from pg_catalog.jsonb_array_elements(payload) loop
    if pg_catalog.jsonb_typeof(slot) is distinct from 'object' then return false; end if;
    if slot - 'kind' - 'time' <> '{}'::jsonb then return false; end if;
    if pg_catalog.jsonb_typeof(slot->'kind') is distinct from 'string'
      or pg_catalog.jsonb_typeof(slot->'time') is distinct from 'string' then return false; end if;
    kind := slot->>'kind';
    clock_time := slot->>'time';
    if kind not in ('flexible','football','strength','recovery','other') then return false; end if;
    if clock_time <> '' and (
      kind in ('flexible','recovery') or clock_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    ) then return false; end if;
  end loop;
  return true;
end;
$$;
revoke all on function bq_week_schedule_private.valid_week(jsonb) from public, anon, authenticated;
grant execute on function bq_week_schedule_private.valid_week(jsonb) to authenticated;

create table public.bq_private_week_schedule_v1 (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  week jsonb not null check (bq_week_schedule_private.valid_week(week)),
  revision uuid not null default pg_catalog.gen_random_uuid()
);

alter table public.bq_private_week_schedule_v1 enable row level security;
alter table public.bq_private_week_schedule_v1 force row level security;
revoke all on public.bq_private_week_schedule_v1 from public, anon, authenticated;
grant select, delete on public.bq_private_week_schedule_v1 to authenticated;
grant insert (owner_id,week,revision), update (week,revision) on public.bq_private_week_schedule_v1 to authenticated;

create policy bq_week_schedule_select_own on public.bq_private_week_schedule_v1
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy bq_week_schedule_insert_own on public.bq_private_week_schedule_v1
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy bq_week_schedule_update_own on public.bq_private_week_schedule_v1
  for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy bq_week_schedule_delete_own on public.bq_private_week_schedule_v1
  for delete to authenticated using ((select auth.uid()) = owner_id);

commit;
