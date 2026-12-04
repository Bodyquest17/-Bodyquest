begin;
set local lock_timeout = '3s';

-- Use the existing BodyQuest allowlist (also used for quest administration).
-- Fail closed if its contract changed or clients can modify it.
do $$
begin
  if to_regprocedure('public.is_bodyquest_admin()') is null
    or to_regclass('public.bodyquest_admins') is null then
    raise exception 'BodyQuest admin registry missing';
  end if;
  if has_table_privilege('authenticated','public.bodyquest_admins','insert,update,delete,truncate')
    or has_table_privilege('anon','public.bodyquest_admins','insert,update,delete,truncate')
    or has_any_column_privilege('authenticated','public.bodyquest_admins','insert,update')
    or has_any_column_privilege('anon','public.bodyquest_admins','insert,update') then
    raise exception 'BodyQuest admin registry writable by client roles';
  end if;
end;
$$;
create schema bq_mail_private;
revoke all on schema bq_mail_private from public, anon, authenticated;
create table bq_mail_private.settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false
);
insert into bq_mail_private.settings default values;
create table bq_mail_private.messages (
  id bigint generated always as identity primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  from_team boolean not null,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  sent_at timestamptz not null default now()
);
create index bq_mail_message_thread_idx on bq_mail_private.messages (athlete_id, id desc);
create table bq_mail_private.broadcasts (
  id bigint generated always as identity primary key,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  sent_at timestamptz not null default now()
);
create table bq_mail_private.broadcast_recipients (
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  broadcast_id bigint not null references bq_mail_private.broadcasts(id) on delete cascade,
  primary key (athlete_id, broadcast_id)
);
alter table bq_mail_private.settings enable row level security;
alter table bq_mail_private.messages enable row level security;
alter table bq_mail_private.broadcasts enable row level security;
alter table bq_mail_private.broadcast_recipients enable row level security;
revoke all on all tables in schema bq_mail_private from public, anon, authenticated;

create function public.bq_mail_status()
returns table (is_admin boolean, is_active boolean)
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.is_bodyquest_admin(), false),
         exists (select 1 from bq_mail_private.settings s where s.enabled)
           and exists (select 1 from public.bodyquest_admins);
$$;

create function public.bq_mail_thread(p_athlete uuid default null, p_before bigint default null)
returns table (id bigint, from_team boolean, body text, sent_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null or (p_athlete is not null and public.is_bodyquest_admin() is not true) then
    raise exception 'Kein Zugriff' using errcode = '42501';
  end if;
  return query select m.id, m.from_team, m.body, m.sent_at
    from bq_mail_private.messages m
    where m.athlete_id = coalesce(p_athlete, v_uid)
      and (p_before is null or m.id < p_before)
    order by m.id desc limit 41;
end;
$$;

create function public.bq_mail_send(p_body text, p_athlete uuid default null)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_target uuid := coalesce(p_athlete, v_uid);
  v_body text := btrim(p_body, E' \n\t\r');
begin
  if v_uid is null or (p_athlete is not null and public.is_bodyquest_admin() is not true) then
    raise exception 'Kein Zugriff' using errcode = '42501';
  end if;
  if not exists (select 1 from bq_mail_private.settings s where s.enabled)
    or not exists (select 1 from public.bodyquest_admins) then
    raise exception 'Postfach nicht freigeschaltet' using errcode = '55000';
  end if;
  if v_body is null or char_length(v_body) not between 1 and 2000 then
    raise exception 'Schreibe 1–2.000 Zeichen' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_target)
    or exists (select 1 from public.bodyquest_admins a where a.user_id = v_target) then
    raise exception 'Athlet nicht verfügbar' using errcode = '22023';
  end if;
  if p_athlete is null then
    perform pg_advisory_xact_lock(hashtextextended('bq-mail:' || v_uid::text, 0));
    if (select count(*) from bq_mail_private.messages m where m.athlete_id = v_uid
      and not m.from_team and m.sent_at > now() - interval '1 minute') >= 5 then
      raise exception 'Bitte warte einen Moment vor der nächsten Nachricht' using errcode = 'P0001';
    end if;
  end if;
  insert into bq_mail_private.messages (athlete_id, from_team, body) values(v_target, p_athlete is not null, v_body);
end;
$$;

create function public.bq_mail_athletes(p_search text default '', p_offset integer default 0)
returns table (athlete_id uuid, display_name text, last_message timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if public.is_bodyquest_admin() is not true then
    raise exception 'Kein Zugriff' using errcode = '42501';
  end if;
  return query
    select p.id, coalesce(nullif(btrim(p.username), ''), 'Athlet · ' || left(p.id::text,8)), m.sent_at
    from public.profiles p
    left join lateral (select msg.sent_at from bq_mail_private.messages msg where msg.athlete_id=p.id order by msg.id desc limit 1) m on true
    where not exists (select 1 from public.bodyquest_admins a where a.user_id = p.id)
      and (coalesce(btrim(p_search), '') = '' or
           strpos(lower(coalesce(p.username, '')), lower(left(btrim(p_search),80))) > 0
           or strpos(p.id::text, lower(left(btrim(p_search),36))) > 0)
    order by m.sent_at desc nulls last, lower(coalesce(p.username,'')), p.id
    offset greatest(0, least(coalesce(p_offset,0),100000)) limit 26;
end;
$$;

create function public.bq_mail_broadcast(p_body text)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_body text := btrim(p_body, E' \n\t\r');
  v_id bigint;
  v_count int;
begin
  if public.is_bodyquest_admin() is not true then
    raise exception 'Kein Zugriff' using errcode = '42501';
  end if;
  if not exists (select 1 from bq_mail_private.settings s where s.enabled) then
    raise exception 'Postfach nicht freigeschaltet' using errcode = '55000';
  end if;
  if v_body is null or char_length(v_body) not between 1 and 2000 then
    raise exception 'Schreibe 1–2.000 Zeichen' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('bq-mail:broadcast', 0));
  if exists (select 1 from bq_mail_private.broadcasts b
    where b.body = v_body and b.sent_at > now() - interval '5 minutes') then
    raise exception 'Diese Rundnachricht wurde gerade schon gesendet' using errcode = 'P0001';
  end if;
  insert into bq_mail_private.broadcasts (body) values(v_body) returning id into v_id;
  insert into bq_mail_private.broadcast_recipients (athlete_id, broadcast_id)
    select p.id, v_id from public.profiles p
      where not exists (select 1 from public.bodyquest_admins a where a.user_id = p.id);
  get diagnostics v_count = row_count;
  if v_count = 0 then raise exception 'Keine Athleten verfügbar' using errcode = '22023'; end if;
  return v_count;
end;
$$;

create function public.bq_mail_announcements(p_before bigint default null)
returns table (id bigint, body text, sent_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select b.id, b.body, b.sent_at
    from bq_mail_private.broadcast_recipients r join bq_mail_private.broadcasts b on b.id = r.broadcast_id
   where r.athlete_id = auth.uid() and (p_before is null or r.broadcast_id < p_before)
   order by r.broadcast_id desc limit 21;
$$;

revoke all on function public.bq_mail_status(), public.bq_mail_thread(uuid,bigint),
  public.bq_mail_send(text,uuid), public.bq_mail_athletes(text,int),
  public.bq_mail_broadcast(text), public.bq_mail_announcements(bigint) from public, anon, authenticated;
grant execute on function public.bq_mail_status(), public.bq_mail_thread(uuid,bigint),
  public.bq_mail_send(text,uuid), public.bq_mail_athletes(text,int),
  public.bq_mail_broadcast(text), public.bq_mail_announcements(bigint) to authenticated;
commit;
