begin;

-- Install only after verifying the BodyQuest database and its privacy flags.
create schema if not exists bq_profile_private;
revoke all on schema bq_profile_private from public, anon, authenticated;
grant usage on schema bq_profile_private to authenticated;

create table public.bq_profile_social_links (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  instagram text check (instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  tiktok text check (tiktok ~ '^[A-Za-z0-9._]{1,24}$'),
  linkedin text check (linkedin ~ '^[A-Za-z0-9-]{1,100}$'),
  share_instagram boolean not null default false check (not share_instagram or instagram is not null),
  share_tiktok boolean not null default false check (not share_tiktok or tiktok is not null),
  share_linkedin boolean not null default false check (not share_linkedin or linkedin is not null)
);

alter table public.bq_profile_social_links enable row level security;
revoke all on public.bq_profile_social_links from public, anon, authenticated;
grant select, insert, update, delete on public.bq_profile_social_links to authenticated;
create policy bq_social_only_owner
  on public.bq_profile_social_links for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Only this narrowly scoped helper can read another member's opted-in fields.
-- This schema must not be added to the Supabase Data API exposed schema list.
create function bq_profile_private.shared_social(p_member uuid)
returns table (instagram text, tiktok text, linkedin text)
language sql stable security definer set search_path = ''
as $$
  select case when s.share_instagram then s.instagram end,
         case when s.share_tiktok then s.tiktok end,
         case when s.share_linkedin then s.linkedin end
    from public.bq_profile_social_links s
    join public.profiles p on p.id = s.user_id
   where auth.uid() is not null and s.user_id = p_member
     and p.is_public is true and p.show_in_leaderboard is true
     and (s.share_instagram or s.share_tiktok or s.share_linkedin);
$$;
revoke all on function bq_profile_private.shared_social(uuid) from public, anon, authenticated;
grant execute on function bq_profile_private.shared_social(uuid) to authenticated;

create function public.bq_get_athlete_social_links(p_member uuid)
returns table (instagram text, tiktok text, linkedin text)
language sql stable security invoker set search_path = ''
as $$
  select s.instagram, s.tiktok, s.linkedin
    from bq_profile_private.shared_social(p_member) s
   where exists (
     select 1
       from public.get_bodyquest_leaderboard() item
      where item.user_id::text = p_member::text
   );
$$;
revoke all on function public.bq_get_athlete_social_links(uuid) from public, anon, authenticated;
grant execute on function public.bq_get_athlete_social_links(uuid) to authenticated;

commit;
