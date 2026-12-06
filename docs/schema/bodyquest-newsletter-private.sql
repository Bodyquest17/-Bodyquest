-- Optional BodyQuest newsletter store. Service-role RPCs only; does not enroll
-- accounts, read profiles or send mail. Apply only to an authorized isolated
-- project for verification before considering production.
begin;
set local lock_timeout = '3s';

create schema bq_newsletter_private;
revoke all on schema bq_newsletter_private from public, anon, authenticated, service_role;

create table bq_newsletter_private.subscriptions (
  email text primary key check (length(email) between 5 and 254 and email=lower(btrim(email))),
  consent_version text not null check (consent_version='bodyquest-newsletter-v1'),
  requested_at timestamptz not null,
  expires_at timestamptz not null,
  confirmed_at timestamptz,
  confirmation_digest text unique check (confirmation_digest ~ '^[0-9a-f]{64}$'),
  withdrawal_digest text not null unique check (withdrawal_digest ~ '^[0-9a-f]{64}$'),
  check (expires_at=requested_at+interval '24 hours'),
  check ((confirmed_at is null)=(confirmation_digest is not null))
);
create table bq_newsletter_private.request_budget (
  scope text not null check (scope ~ '^(global|source:[0-9a-f]{64})$'),
  bucket_day date not null,
  total integer not null check (total between 1 and 100),
  primary key (scope,bucket_day)
);
alter table bq_newsletter_private.subscriptions enable row level security;
alter table bq_newsletter_private.request_budget enable row level security;
revoke all on all tables in schema bq_newsletter_private from public, anon, authenticated, service_role;

create function public.bq_reserve_newsletter_confirmation(
  p_email text, p_source text, p_version text, p_confirmation text, p_withdrawal text
) returns boolean language plpgsql security definer set search_path='' as $$
declare
  current_time_ timestamptz := statement_timestamp();
  today_ date := (current_time_ at time zone 'UTC')::date;
  source_scope text := 'source:'||p_source;
begin
  if p_email is null or length(p_email) not between 5 and 254
     or p_email<>lower(btrim(p_email)) or p_email !~ '^[^@[:space:][:cntrl:]]+@[^@[:space:][:cntrl:]]+[.][^@[:space:][:cntrl:]]+$'
     or p_version is distinct from 'bodyquest-newsletter-v1'
     or p_source is null or p_source !~ '^[0-9a-f]{64}$'
     or p_confirmation is null or p_confirmation !~ '^[0-9a-f]{64}$'
     or p_withdrawal is null or p_withdrawal !~ '^[0-9a-f]{64}$'
     or p_confirmation=p_withdrawal
  then return false; end if;
  -- Serialize reservations so both quotas, expired records and address checks
  -- remain consistent even if several server instances receive requests.
  perform pg_advisory_xact_lock(1421862501,503);
  delete from bq_newsletter_private.request_budget where bucket_day<today_;
  delete from bq_newsletter_private.subscriptions
    where confirmed_at is null and expires_at<=current_time_;
  if exists (select 1 from bq_newsletter_private.subscriptions where email=p_email)
     or coalesce((select total from bq_newsletter_private.request_budget where scope='global' and bucket_day=today_),0)>=100
     or coalesce((select total from bq_newsletter_private.request_budget where scope=source_scope and bucket_day=today_),0)>=3
  then return false; end if;
  insert into bq_newsletter_private.subscriptions
    (email,consent_version,requested_at,expires_at,confirmation_digest,withdrawal_digest)
  values (p_email,p_version,current_time_,current_time_+interval '24 hours',p_confirmation,p_withdrawal);
  insert into bq_newsletter_private.request_budget as budget (scope,bucket_day,total)
    values ('global',today_,1),(source_scope,today_,1)
  on conflict (scope,bucket_day) do update set total=budget.total+1;
  return true;
end;
$$;

create function public.bq_confirm_newsletter(p_digest text)
returns boolean language plpgsql security definer set search_path='' as $$
declare current_time_ timestamptz := statement_timestamp();
begin
  if p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then return false; end if;
  update bq_newsletter_private.subscriptions set confirmed_at=current_time_,confirmation_digest=null
    where confirmation_digest=p_digest and confirmed_at is null and expires_at>current_time_;
  return found;
end;
$$;

create function public.bq_withdraw_newsletter(p_digest text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then return; end if;
  -- Intentionally return no identity or indication of a match.
  delete from bq_newsletter_private.subscriptions where withdrawal_digest=p_digest;
end;
$$;

create function public.bq_purge_expired_newsletter()
returns void language plpgsql security definer set search_path='' as $$
declare current_time_ timestamptz := statement_timestamp();
begin
  perform pg_advisory_xact_lock(1421862501,503);
  delete from bq_newsletter_private.subscriptions where confirmed_at is null and expires_at<=current_time_;
  delete from bq_newsletter_private.request_budget where bucket_day<(current_time_ at time zone 'UTC')::date;
end;
$$;

revoke all on function public.bq_reserve_newsletter_confirmation(text,text,text,text,text),
  public.bq_confirm_newsletter(text),public.bq_withdraw_newsletter(text),public.bq_purge_expired_newsletter()
  from public, anon, authenticated;
grant execute on function public.bq_reserve_newsletter_confirmation(text,text,text,text,text),
  public.bq_confirm_newsletter(text),public.bq_withdraw_newsletter(text),public.bq_purge_expired_newsletter()
  to service_role;
commit;
