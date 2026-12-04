-- Additive BodyQuest cash-code migration. Use the BodyQuest database only.
begin;

do $$
begin
  if to_regprocedure('public.is_bodyquest_admin()') is null
     or to_regprocedure('public.bq_my_premium_status()') is null
     or to_regprocedure('public.bq_redeem_premium_code(text)') is null
     or to_regprocedure('public.arena_has_access()') is null
     or to_regprocedure('public.arena_complete_session(jsonb,uuid)') is null then
    raise exception 'BodyQuest legacy Premium/arena/admin RPCs must be verified before installation';
  end if;
  if position('arena_has_access' in pg_get_functiondef('public.arena_complete_session(jsonb,uuid)'::regprocedure)) = 0 then
    raise exception 'BodyQuest arena completion must use arena_has_access before installation';
  end if;
end $$;

create table if not exists public.bq_premium_cash_codes_v2 (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  request_id uuid not null unique,
  user_id uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  amount_cents integer not null,
  duration_months integer not null,
  code_digest bytea not null unique,
  note text check (char_length(note) <= 1000),
  paid_at timestamptz not null default now(),
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  check ((duration_months, amount_cents) in ((3,9999),(6,34999),(12,49999)))
);

create table if not exists public.bq_premium_entitlements_v2 (
  user_id uuid primary key references auth.users(id) on delete cascade,
  premium_until timestamptz not null
);

alter table public.bq_premium_cash_codes_v2 enable row level security;
alter table public.bq_premium_entitlements_v2 enable row level security;
revoke all on public.bq_premium_cash_codes_v2, public.bq_premium_entitlements_v2 from public, anon, authenticated;

create or replace function public.bq_premium_cash_plans_v2()
returns table(months integer, amount_cents integer)
language sql stable set search_path = ''
as $$ values (3,9999),(6,34999),(12,49999) $$;

create or replace function public.bq_premium_min_level_v2()
returns integer language sql immutable set search_path = ''
as $$ select 6 $$;

create or replace function public.bq_legacy_premium_status_json_v2()
returns jsonb language sql stable security definer set search_path = ''
as $$ select to_jsonb(s) from public.bq_my_premium_status() as s limit 1 $$;

create or replace function public.bq_my_premium_status_v2()
returns table(is_premium boolean, premium_until timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_legacy jsonb;
  v_legacy_until timestamptz;
  v_legacy_active boolean;
  v_new_until timestamptz;
begin
  if auth.uid() is null then raise insufficient_privilege using message = 'Nicht angemeldet'; end if;
  v_legacy := public.bq_legacy_premium_status_json_v2();
  v_legacy_until := nullif(v_legacy->>'premium_until', '')::timestamptz;
  v_legacy_active := coalesce((v_legacy->>'is_premium')::boolean,false)
    and (v_legacy_until is null or v_legacy_until > now());
  select e.premium_until into v_new_until from public.bq_premium_entitlements_v2 e where e.user_id = auth.uid();
  return query select
    v_legacy_active or coalesce(v_new_until > now(), false),
    case when v_legacy_active and v_legacy_until is null then null
         else greatest(case when v_legacy_active then v_legacy_until end, v_new_until)
    end;
end $$;

create or replace function public.bq_create_premium_code_v2(
  p_user_id uuid, p_months integer, p_expected_amount_cents integer, p_request_id uuid, p_note text
)
returns table(code text, payment_id uuid, amount_cents integer, duration_months integer, code_expires_at timestamptz)
language plpgsql security definer set search_path = ''
as $$
declare
  v_admin uuid := auth.uid();
  v_row public.bq_premium_cash_codes_v2%rowtype;
  v_price integer;
  v_code text;
begin
  if v_admin is null or not coalesce(public.is_bodyquest_admin(), false) then
    raise insufficient_privilege using message = 'Nicht autorisiert';
  end if;
  select p.amount_cents into v_price from public.bq_premium_cash_plans_v2() p where p.months = p_months;
  if v_price is null or v_price is distinct from p_expected_amount_cents or p_request_id is null or char_length(p_note) > 1000 then
    raise invalid_parameter_value using message = 'Ungültiger Premium-Tarif oder Vorgang';
  end if;
  if not exists (select 1 from public.profiles p where p.id = p_user_id and p.level >= public.bq_premium_min_level_v2()) then
    raise invalid_parameter_value using message = format('Premium ist erst ab Level %s verfügbar', public.bq_premium_min_level_v2());
  end if;
  v_code := 'BQ2-' || upper(replace(pg_catalog.gen_random_uuid()::text, '-', ''));
  insert into public.bq_premium_cash_codes_v2
    (request_id,user_id,created_by,amount_cents,duration_months,code_digest,note,expires_at)
  values
    (p_request_id,p_user_id,v_admin,v_price,p_months,pg_catalog.sha256(pg_catalog.convert_to(v_code,'UTF8')),
      nullif(btrim(p_note),''),now() + interval '30 days')
  on conflict (request_id) do nothing returning * into v_row;
  if not found then
    raise unique_violation using message = 'Vorgang bereits erfasst';
  end if;
  return query select v_code, v_row.id, v_row.amount_cents, v_row.duration_months, v_row.expires_at;
end $$;

create or replace function public.bq_redeem_premium_code_v2(p_code text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_code text := upper(btrim(p_code));
  v_row public.bq_premium_cash_codes_v2%rowtype;
  v_active_until timestamptz;
  v_until timestamptz;
begin
  if v_user_id is null then raise insufficient_privilege using message = 'Nicht angemeldet'; end if;
  if v_code is null or length(v_code) <> 36 or v_code !~ '^BQ2-[0-9A-F]{32}$' then return false; end if;
  -- Separate lock namespace. Two different valid codes for one member must stack.
  perform pg_catalog.pg_advisory_xact_lock(5022026, pg_catalog.hashtext(v_user_id::text));
  select c.* into v_row from public.bq_premium_cash_codes_v2 c
  where c.user_id = v_user_id and c.code_digest = pg_catalog.sha256(pg_catalog.convert_to(v_code,'UTF8'))
    and c.redeemed_at is null and c.expires_at > now()
  for update;
  if not found then return false; end if;
  select p.premium_until into v_active_until from public.bq_my_premium_status_v2() p where p.is_premium;
  v_until := ((greatest(now(),v_active_until) at time zone 'Europe/Berlin')
    + make_interval(months => v_row.duration_months)) at time zone 'Europe/Berlin';
  insert into public.bq_premium_entitlements_v2(user_id,premium_until) values(v_user_id,v_until)
    on conflict(user_id) do update set premium_until = excluded.premium_until;
  update public.bq_premium_cash_codes_v2 set redeemed_at = now() where id = v_row.id;
  return true;
end $$;

-- Existing access overrides and already-paid memberships are honored. Existing
-- arena users, codes, sessions and BQ v1 records are not modified or migrated.
do $$
declare
  v_old_definition text;
  v_renamed_definition text;
begin
  if to_regprocedure('public.bq_arena_has_legacy_access_v1()') is null then
    v_old_definition := pg_get_functiondef('public.arena_has_access()'::regprocedure);
    v_renamed_definition := regexp_replace(
      v_old_definition,
      '^CREATE OR REPLACE FUNCTION public[.]arena_has_access[(][)]',
      'CREATE OR REPLACE FUNCTION public.bq_arena_has_legacy_access_v1()'
    );
    if v_renamed_definition is null or v_renamed_definition = v_old_definition then
      raise exception 'BodyQuest legacy arena access RPC header differs; inspect before installation';
    end if;
    execute v_renamed_definition;
  end if;
end $$;

create or replace function public.arena_has_access()
returns boolean language sql stable security definer set search_path = ''
as $$
  select case when auth.uid() is null then false
    -- The legacy session RPC already gates Level 5. Let free members finish without
    -- ever marking their account as paid or granting a persistent entitlement.
    else exists (select 1 from public.profiles p where p.id = auth.uid() and p.level < public.bq_premium_min_level_v2())
      or coalesce(public.bq_arena_has_legacy_access_v1(), false)
      or exists(select 1 from public.bq_my_premium_status_v2() p where p.is_premium)
  end
$$;

revoke all on function public.bq_legacy_premium_status_json_v2() from public, anon, authenticated;
revoke all on function public.bq_arena_has_legacy_access_v1() from public, anon, authenticated;
revoke all on function public.bq_premium_cash_plans_v2() from public, anon, authenticated;
revoke all on function public.bq_premium_min_level_v2() from public, anon, authenticated;
revoke all on function public.bq_my_premium_status_v2() from public, anon, authenticated;
revoke all on function public.bq_create_premium_code_v2(uuid,integer,integer,uuid,text) from public, anon, authenticated;
revoke all on function public.bq_redeem_premium_code_v2(text) from public, anon, authenticated;
revoke all on function public.arena_has_access() from public, anon, authenticated;

grant execute on function public.bq_premium_cash_plans_v2() to authenticated;
grant execute on function public.bq_premium_min_level_v2() to authenticated;
grant execute on function public.bq_my_premium_status_v2() to authenticated;
grant execute on function public.bq_create_premium_code_v2(uuid,integer,integer,uuid,text) to authenticated;
grant execute on function public.bq_redeem_premium_code_v2(text) to authenticated;
grant execute on function public.arena_has_access() to authenticated;

commit;
