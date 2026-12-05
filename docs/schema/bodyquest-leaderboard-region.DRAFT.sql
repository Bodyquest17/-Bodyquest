-- DRAFT ONLY. Not a migration; never run against production before isolated
-- staging, approval, role checks and deploy/rollback verification.
begin;
set local lock_timeout = '3s';

create schema bq_region_private;
revoke all on schema bq_region_private from public, anon, authenticated;
grant usage on schema bq_region_private to authenticated;

create table bq_region_private.settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false
);
insert into bq_region_private.settings(singleton) values (true);
alter table bq_region_private.settings enable row level security;
revoke all on table bq_region_private.settings from public, anon, authenticated;

create table bq_region_private.regions (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  region_code text not null check (region_code in (
    'BW','BY','BE','BB','HB','HH','HE','MV','NI','NW','RP','SL','SN','ST','SH','TH'
  )),
  share_region boolean not null default false
);
alter table bq_region_private.regions enable row level security;
revoke all on table bq_region_private.regions from public, anon, authenticated;

create function bq_region_private.read_own()
returns table (region_code text,share_region boolean)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from bq_region_private.settings s where s.singleton and s.enabled
  ) then raise exception 'BodyQuest region feature unavailable' using errcode = '42501'; end if;
  return query select r.region_code,r.share_region from bq_region_private.regions r where r.user_id=auth.uid();
end;
$$;

create function bq_region_private.save_own(p_region_code text,p_share_region boolean)
returns void
language plpgsql volatile security definer set search_path = ''
as $$
declare member_id uuid:=auth.uid();
begin
  if member_id is null or not exists (
    select 1 from bq_region_private.settings s where s.singleton and s.enabled
  ) then raise exception 'BodyQuest region feature unavailable' using errcode = '42501'; end if;

  if p_share_region is null or (p_region_code is null and p_share_region) then
    raise exception 'Invalid region opt-in' using errcode = '22023';
  end if;
  if p_region_code is null then
    delete from bq_region_private.regions where user_id=member_id;
    return;
  end if;
  if p_region_code not in ('BW','BY','BE','BB','HB','HH','HE','MV','NI','NW','RP','SL','SN','ST','SH','TH') then
    raise exception 'Invalid German region code' using errcode = '22023';
  end if;
  if p_share_region and not exists (
    select 1 from public.profiles p where p.id=member_id and p.is_public is true and p.show_in_leaderboard is true
  ) then
    raise exception 'Profile sharing is not enabled' using errcode = '42501';
  end if;
  insert into bq_region_private.regions(user_id,region_code,share_region) values (member_id,p_region_code,p_share_region)
    on conflict (user_id) do update set region_code=excluded.region_code,share_region=excluded.share_region;
end;
$$;

create function bq_region_private.read_shared(p_member uuid)
returns table (region_code text)
language sql stable security definer set search_path = ''
as $$
  select r.region_code
    from bq_region_private.regions r join public.profiles p on p.id=r.user_id
   where auth.uid() is not null and r.user_id=p_member and r.share_region is true
     and p.is_public is true and p.show_in_leaderboard is true
     and exists (select 1 from bq_region_private.settings s where s.singleton and s.enabled)
     and exists (select 1 from public.get_bodyquest_leaderboard() item where item.user_id=p_member);
$$;

-- Only guarded invoker wrappers are in the exposed public schema.
revoke all on function bq_region_private.read_own() from public, anon, authenticated;
revoke all on function bq_region_private.save_own(text,boolean) from public, anon, authenticated;
revoke all on function bq_region_private.read_shared(uuid) from public, anon, authenticated;
grant execute on function bq_region_private.read_own() to authenticated;
grant execute on function bq_region_private.save_own(text,boolean) to authenticated;
grant execute on function bq_region_private.read_shared(uuid) to authenticated;

create function public.bq_get_my_leaderboard_region()
returns table (region_code text,share_region boolean)
language sql stable security invoker set search_path = ''
as $$ select r.region_code,r.share_region from bq_region_private.read_own() r $$;

create function public.bq_set_my_leaderboard_region(p_region_code text,p_share_region boolean)
returns void
language sql volatile security invoker set search_path = ''
as $$ select bq_region_private.save_own(p_region_code,p_share_region) $$;

create function public.bq_get_athlete_leaderboard_region(p_member uuid)
returns table (region_code text)
language sql stable security invoker set search_path = ''
as $$ select r.region_code from bq_region_private.read_shared(p_member) r $$;

revoke all on function public.bq_get_my_leaderboard_region() from public, anon, authenticated;
revoke all on function public.bq_set_my_leaderboard_region(text,boolean) from public, anon, authenticated;
revoke all on function public.bq_get_athlete_leaderboard_region(uuid) from public, anon, authenticated;
grant execute on function public.bq_get_my_leaderboard_region() to authenticated;
grant execute on function public.bq_set_my_leaderboard_region(text,boolean) to authenticated;
grant execute on function public.bq_get_athlete_leaderboard_region(uuid) to authenticated;
commit;
