-- BodyQuest only. Personal quests and participation are private and separate from XP-bearing missions.
begin;

create table public.bq_challenge_catalog (
  challenge_key text primary key check (challenge_key ~ '^[a-z0-9-]{3,48}
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  quest_key text not null check (quest_key in (
    'recovery', 'food', 'pause', 'light', 'move-muscle', 'move-endurance', 'move-balance',
    'move-sport', 'plan-muscle', 'plan-endurance', 'plan-balance', 'plan-sport'
  )),
  primary key (user_id, day, quest_key)
);

create table public.bq_challenge_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_key text not null references public.bq_challenge_catalog(challenge_key),
  starts_on date not null,
  primary key (user_id, challenge_key, starts_on)
);

alter table public.bq_challenge_catalog enable row level security;
revoke all on public.bq_challenge_catalog from public, anon, authenticated;
grant select on public.bq_challenge_catalog to authenticated;
grant insert (challenge_key, title, description, days, target) on public.bq_challenge_catalog to authenticated;
grant update (published) on public.bq_challenge_catalog to authenticated;
create policy bq_catalog_read on public.bq_challenge_catalog for select to authenticated
using (published or (select public.bq_can_manage_challenges()));
create policy bq_catalog_insert on public.bq_challenge_catalog for insert to authenticated
with check (not published and (select public.bq_can_manage_challenges()));
-- Publication is one-way: keep challenge rules fixed once members can enroll.
create policy bq_catalog_publish on public.bq_challenge_catalog for update to authenticated
using (not published and (select public.bq_can_manage_challenges()))
with check (published and (select public.bq_can_manage_challenges()));

alter table public.bq_quest_checkins enable row level security;
alter table public.bq_challenge_entries enable row level security;
revoke all on public.bq_quest_checkins, public.bq_challenge_entries from public, anon, authenticated;
grant select on public.bq_quest_checkins, public.bq_challenge_entries to authenticated;
create policy bq_quest_checkins_read_own on public.bq_quest_checkins for select to authenticated using ((select auth.uid()) = user_id);
create policy bq_challenge_entries_read_own on public.bq_challenge_entries for select to authenticated using ((select auth.uid()) = user_id);

create function public.bq_check_in_quest(p_day date, p_quest_key text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  berlin_day date := (now() at time zone 'Europe/Berlin')::date;
begin
  if member_id is null then raise exception 'Anmeldung erforderlich'; end if;
  if p_day is distinct from berlin_day then raise exception 'Der Quest-Tag hat gewechselt.'; end if;
  insert into public.bq_quest_checkins (user_id, day, quest_key)
  values (member_id, berlin_day, p_quest_key) on conflict do nothing;
end;
$$;

create function public.bq_start_challenge(p_challenge_key text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  berlin_day date := (now() at time zone 'Europe/Berlin')::date;
  duration int;
begin
  if member_id is null then raise exception 'Anmeldung erforderlich'; end if;
  select c.days into duration from public.bq_challenge_catalog as c
  where c.challenge_key = p_challenge_key and c.published;
  if duration is null then raise exception 'Unbekannte Challenge.'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(member_id::text || ':' || p_challenge_key, 0));
  -- Multiple button clicks must not open another attempt or rewind the start date.
  if exists (
    select 1 from public.bq_challenge_entries as e
    where e.user_id = member_id and e.challenge_key = p_challenge_key
      and e.starts_on <= berlin_day and e.starts_on + duration > berlin_day
  ) then return; end if;
  insert into public.bq_challenge_entries (user_id, challenge_key, starts_on)
  values (member_id, p_challenge_key, berlin_day) on conflict do nothing;
end;
$$;

revoke all on function public.bq_check_in_quest(date, text) from public, anon, authenticated;
grant execute on function public.bq_check_in_quest(date, text) to authenticated;
revoke all on function public.bq_start_challenge(text) from public, anon, authenticated;
grant execute on function public.bq_start_challenge(text) to authenticated;

-- Return one compact summary per recently started attempt. All rows are scoped by existing RLS.
create function public.bq_get_challenge_progress()
returns table(challenge_key text, starts_on date, checked_days date[])
language sql stable security invoker set search_path = '' as $
  select e.challenge_key, e.starts_on,
    coalesce(
      array_agg(distinct q.day order by q.day) filter (where q.day is not null),
      '{}'::date[]
    )
  from public.bq_challenge_entries as e
  join public.bq_challenge_catalog as c on c.challenge_key = e.challenge_key
  left join public.bq_quest_checkins as q
    on q.user_id = e.user_id
    and q.day >= e.starts_on
    and q.day < e.starts_on + c.days
    and q.day <= (now() at time zone 'Europe/Berlin')::date
  where e.user_id = (select auth.uid())
  group by e.challenge_key, e.starts_on
  order by e.starts_on desc;
$;

revoke all on function public.bq_get_challenge_progress() from public, anon, authenticated;
grant execute on function public.bq_get_challenge_progress() to authenticated;

commit;
),
  title text not null check (char_length(btrim(title)) between 3 and 80),
  description text not null check (char_length(btrim(description)) between 10 and 400),
  days integer not null check (days in (7, 14, 30)),
  target integer not null check (target between 1 and days),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

insert into public.bq_challenge_catalog (challenge_key, title, description, days, target, published) values
  ('start-7', 'Konstant starten', 'Finde einen machbaren Start und sammle fünf Tage mit einem persönlichen Quest.', 7, 5, true),
  ('rhythm-14', 'Rhythmus aufbauen', 'Entwickle eine alltagstaugliche Routine: Zehn Quest-Tage in zwei Wochen.', 14, 10, true),
  ('momentum-30', 'Dranbleiben', 'Bleib flexibel und sammle 22 Tage mit einem Quest. Ruhetage sind eingeplant.', 30, 22, true);

-- Recognize the existing BodyQuest helper used by the existing Admin Dashboard. Fail closed if absent.
create function public.bq_can_manage_challenges()
returns boolean language plpgsql stable security definer set search_path = '' as $
declare
  allowed boolean := false;
begin
  if auth.uid() is null or pg_catalog.to_regprocedure('public.is_bodyquest_admin()') is null then return false; end if;
  execute 'select public.is_bodyquest_admin()' into allowed;
  return coalesce(allowed, false);
end;
$;
revoke all on function public.bq_can_manage_challenges() from public, anon, authenticated;
grant execute on function public.bq_can_manage_challenges() to authenticated;

create table public.bq_quest_checkins (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  quest_key text not null check (quest_key in (
    'recovery', 'food', 'pause', 'light', 'move-muscle', 'move-endurance', 'move-balance',
    'move-sport', 'plan-muscle', 'plan-endurance', 'plan-balance', 'plan-sport'
  )),
  primary key (user_id, day, quest_key)
);

create table public.bq_challenge_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_key text not null check (challenge_key in ('start-7', 'rhythm-14', 'momentum-30')),
  starts_on date not null,
  primary key (user_id, challenge_key, starts_on)
);

alter table public.bq_quest_checkins enable row level security;
alter table public.bq_challenge_entries enable row level security;
revoke all on public.bq_quest_checkins, public.bq_challenge_entries from public, anon, authenticated;
grant select on public.bq_quest_checkins, public.bq_challenge_entries to authenticated;
create policy bq_quest_checkins_read_own on public.bq_quest_checkins for select to authenticated using ((select auth.uid()) = user_id);
create policy bq_challenge_entries_read_own on public.bq_challenge_entries for select to authenticated using ((select auth.uid()) = user_id);

create function public.bq_check_in_quest(p_day date, p_quest_key text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  berlin_day date := (now() at time zone 'Europe/Berlin')::date;
begin
  if member_id is null then raise exception 'Anmeldung erforderlich'; end if;
  if p_day is distinct from berlin_day then raise exception 'Der Quest-Tag hat gewechselt.'; end if;
  insert into public.bq_quest_checkins (user_id, day, quest_key)
  values (member_id, berlin_day, p_quest_key) on conflict do nothing;
end;
$$;

create function public.bq_start_challenge(p_challenge_key text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  berlin_day date := (now() at time zone 'Europe/Berlin')::date;
  duration int := case p_challenge_key when 'start-7' then 7 when 'rhythm-14' then 14 when 'momentum-30' then 30 end;
begin
  if member_id is null then raise exception 'Anmeldung erforderlich'; end if;
  if duration is null then raise exception 'Unbekannte Challenge.'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(member_id::text || ':' || p_challenge_key, 0));
  -- Multiple button clicks must not open another attempt or rewind the start date.
  if exists (
    select 1 from public.bq_challenge_entries as e
    where e.user_id = member_id and e.challenge_key = p_challenge_key
      and e.starts_on <= berlin_day and e.starts_on + duration > berlin_day
  ) then return; end if;
  insert into public.bq_challenge_entries (user_id, challenge_key, starts_on)
  values (member_id, p_challenge_key, berlin_day) on conflict do nothing;
end;
$$;

revoke all on function public.bq_check_in_quest(date, text) from public, anon, authenticated;
grant execute on function public.bq_check_in_quest(date, text) to authenticated;
revoke all on function public.bq_start_challenge(text) from public, anon, authenticated;
grant execute on function public.bq_start_challenge(text) to authenticated;

commit;
