-- BodyQuest only. Staging review artifact: do not run on production or in a shared project.
-- No public RPC, DATA API grants, user role, HTTP path or Telegram calls.
begin;
create schema bq_crm_private;
revoke all on schema bq_crm_private from public, anon, authenticated, service_role;

create table bq_crm_private.connection (
  owner_id uuid primary key,
  phase text not null check (phase in ('issued','pending','connected','disconnected')),
  token_hash text check (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz,
  binding_id uuid,
  chat_id text check (chat_id is null or case when chat_id ~ '^[1-9][0-9]{0,15}$' then chat_id::numeric <= 4503599627370495 else false end),
  verified_at timestamptz,
  changed_at timestamptz not null default pg_catalog.clock_timestamp(),
  check (
    (phase = 'issued' and token_hash is not null and expires_at is not null and binding_id is null and chat_id is null and verified_at is null)
    or (phase = 'pending' and token_hash is null and expires_at is not null and binding_id is not null and chat_id is not null and verified_at is not null)
    or (phase = 'connected' and token_hash is null and expires_at is null and binding_id is not null and chat_id is not null and verified_at is not null)
    or (phase = 'disconnected' and token_hash is null and expires_at is null and binding_id is null and chat_id is null and verified_at is null)
  )
);
alter table bq_crm_private.connection enable row level security;

-- A private database principal must be designed separately. Do NOT grant these
-- functions to browser/API users. Before invoking, trusted application code
-- must independently verify current BodyQuest owner, role and authorization.
create function bq_crm_private.issue(p_owner uuid, p_hash text)
returns boolean language sql set search_path = '' as $$
  with changed as (
    insert into bq_crm_private.connection as c
      (owner_id,phase,token_hash,expires_at)
    select p_owner,'issued',p_hash,pg_catalog.clock_timestamp()+interval '5 minutes'
    where p_owner is not null and p_hash ~ '^[0-9a-f]{64}$'
    on conflict (owner_id) do update set
      phase='issued', token_hash=excluded.token_hash, expires_at=excluded.expires_at,
      binding_id=null, chat_id=null, verified_at=null, changed_at=pg_catalog.clock_timestamp()
    where c.phase <> 'connected' and (c.expires_at is null or c.expires_at <= pg_catalog.clock_timestamp())
    returning 1
  ) select exists (select 1 from changed)
$$;

create function bq_crm_private.stage(p_owner uuid, p_hash text, p_id uuid, p_chat text)
returns boolean language sql set search_path = '' as $$
  with changed as (
    update bq_crm_private.connection set
      phase='pending', token_hash=null, expires_at=pg_catalog.clock_timestamp()+interval '5 minutes',
      binding_id=p_id, chat_id=p_chat, verified_at=pg_catalog.clock_timestamp(), changed_at=pg_catalog.clock_timestamp()
    where owner_id=p_owner and phase='issued' and token_hash=p_hash and expires_at>pg_catalog.clock_timestamp()
      and p_id is not null and case when p_chat ~ '^[1-9][0-9]{0,15}$' then p_chat::numeric<=4503599627370495 else false end
    returning 1
  ) select exists (select 1 from changed)
$$;

create function bq_crm_private.confirm(p_owner uuid, p_id uuid)
returns boolean language sql set search_path = '' as $$
  with changed as (
    update bq_crm_private.connection set
      phase='connected', expires_at=null, changed_at=pg_catalog.clock_timestamp()
    where owner_id=p_owner and phase='pending' and binding_id=p_id and expires_at>pg_catalog.clock_timestamp()
    returning 1
  ) select exists (select 1 from changed)
$$;

create function bq_crm_private.disconnect(p_owner uuid, p_id uuid)
returns boolean language sql set search_path = '' as $$
  with changed as (
    update bq_crm_private.connection set
      phase='disconnected', binding_id=null, chat_id=null, verified_at=null, changed_at=pg_catalog.clock_timestamp()
    where owner_id=p_owner and phase='connected' and binding_id=p_id
    returning 1
  ) select exists (select 1 from changed)
$$;

-- Bounded to the authorized owner; a stale expiry observation cannot erase a
-- freshly created attempt or a recently confirmed binding.
create function bq_crm_private.purge_expired(p_owner uuid)
returns boolean language sql set search_path = '' as $$
  with changed as (
    update bq_crm_private.connection set
      phase='disconnected', token_hash=null, expires_at=null, binding_id=null, chat_id=null,
      verified_at=null, changed_at=pg_catalog.clock_timestamp()
    where owner_id=p_owner and phase in ('issued','pending') and expires_at<=pg_catalog.clock_timestamp()
    returning 1
  ) select exists (select 1 from changed)
$$;

-- Select only fields safe for the authorized admin workflow. An issued token
-- is returned by the issuance workflow once; there is no recovery path here.
create function bq_crm_private.status(p_owner uuid)
returns table(state text, pending_id uuid, binding_id uuid, expires_at timestamptz)
language sql stable set search_path = '' as $$
  select
    case when c.phase='connected' then 'connected'
         when c.phase='pending' and c.expires_at>pg_catalog.statement_timestamp() then 'awaiting-confirmation'
         when c.phase='issued' and c.expires_at>pg_catalog.statement_timestamp() then 'issued'
         else 'disconnected' end,
    case when c.phase='pending' and c.expires_at>pg_catalog.statement_timestamp() then c.binding_id end,
    case when c.phase='connected' then c.binding_id end,
    case when c.phase in ('pending','issued') and c.expires_at>pg_catalog.statement_timestamp() then c.expires_at end
  from (select 1) as anchor left join bq_crm_private.connection c on c.owner_id=p_owner
  where p_owner is not null
$$;

revoke all on all tables in schema bq_crm_private from public, anon, authenticated, service_role;
revoke all on all functions in schema bq_crm_private from public, anon, authenticated, service_role;
commit;
