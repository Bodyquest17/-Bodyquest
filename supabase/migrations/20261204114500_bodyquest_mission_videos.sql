-- BodyQuest video proof uses a separate bucket; the existing photo RPC is untouched.
begin;
set local lock_timeout = '3s';

do $$
begin
  if not exists (
    select 1 from storage.buckets where id='bodyquest-mission-videos'
      and public=false and file_size_limit=6291456
      and allowed_mime_types @> array['video/mp4','video/quicktime','video/webm']::text[]
      and allowed_mime_types <@ array['video/mp4','video/quicktime','video/webm']::text[]
  ) then
    raise exception 'BodyQuest requires a separate private, video-only 6 MiB bucket';
  end if;
  if pg_catalog.to_regprocedure('public.is_bodyquest_admin()') is null then
    raise exception 'BodyQuest Admin-Berechtigung fehlt.';
  end if;
  if not exists (
    select 1 from pg_catalog.pg_class c
    where c.oid='public.mission_proofs'::regclass and c.relrowsecurity
  ) then
    raise exception 'BodyQuest Nachweis-Zugriff ist nicht abgesichert.';
  end if;
end;
$$;

-- Provision the bucket with the standard Storage dashboard/API, not metadata SQL.
create schema bq_proof_private;
revoke all on schema bq_proof_private from public, anon, authenticated;
grant usage on schema bq_proof_private to authenticated;

create function bq_proof_private.can_upload_video(p_name text, p_owner text)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and auth.uid()::text=p_owner
    and p_name ~ ('^' || auth.uid()::text || '/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}' ||
      '/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.](mp4|mov|webm)$')
    and exists (
      select 1 from public.daily_missions m where m.user_id=auth.uid()
        and m.id::text=split_part(p_name,'/',2) and m.status in ('open','rejected')
    )
$$;
revoke all on function bq_proof_private.can_upload_video(text,text) from public, anon, authenticated;
grant execute on function bq_proof_private.can_upload_video(text,text) to authenticated;

create policy bq_video_private_select on storage.objects for select to authenticated
  using (bucket_id='bodyquest-mission-videos' and
    (owner_id=(select auth.uid())::text or (select public.is_bodyquest_admin())));
create policy bq_video_private_select_guard on storage.objects as restrictive for select to authenticated
  using (bucket_id<>'bodyquest-mission-videos' or
    (owner_id=(select auth.uid())::text or (select public.is_bodyquest_admin())));
create policy bq_video_private_insert on storage.objects for insert to authenticated
  with check (bucket_id='bodyquest-mission-videos' and bq_proof_private.can_upload_video(name,owner_id));
create policy bq_video_private_insert_guard on storage.objects as restrictive for insert to authenticated
  with check (bucket_id<>'bodyquest-mission-videos' or bq_proof_private.can_upload_video(name,owner_id));
create policy bq_video_no_member_update on storage.objects as restrictive for update to authenticated
  using (bucket_id<>'bodyquest-mission-videos') with check (bucket_id<>'bodyquest-mission-videos');
create policy bq_video_no_member_delete on storage.objects as restrictive for delete to authenticated
  using (bucket_id<>'bodyquest-mission-videos');
create policy bq_video_no_anonymous on storage.objects as restrictive for all to anon
  using (bucket_id<>'bodyquest-mission-videos') with check (bucket_id<>'bodyquest-mission-videos');

-- No direct API write can spoof the marker reserved for the dedicated writer.
create policy bq_video_proof_marker_insert_guard on public.mission_proofs as restrictive for insert to anon,authenticated
  with check (coalesce(image_path,'') not like '@video/%');
create policy bq_video_proof_marker_update_guard on public.mission_proofs as restrictive for update to anon,authenticated
  using (coalesce(image_path,'') not like '@video/%') with check (coalesce(image_path,'') not like '@video/%');
create policy bq_video_proof_marker_delete_guard on public.mission_proofs as restrictive for delete to anon,authenticated
  using (coalesce(image_path,'') not like '@video/%');

create function public.bq_submit_mission_video(p_mission_id uuid, p_video_path text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  mission_status text;
  object_mime text;
  object_size text;
  proof_marker text := '@video/' || p_video_path;
begin
  if member_id is null or p_mission_id is null or p_video_path is null then
    raise exception 'Anmeldung und Mission erforderlich.';
  end if;
  if p_video_path !~ ('^' || member_id::text || '/' || p_mission_id::text ||
     '/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.](mp4|mov|webm)$') then
    raise exception 'Ungültiger Videopfad.';
  end if;
  if not exists (select 1 from storage.buckets where id='bodyquest-mission-videos' and public=false) then
    raise exception 'Videospeicher nicht verfügbar.';
  end if;
  select m.status into mission_status
    from public.daily_missions m where m.id=p_mission_id and m.user_id=member_id
    for update;
  if mission_status='pending' and exists (
     select 1 from public.mission_proofs p where p.mission_id=p_mission_id and p.user_id=member_id
       and p.status='pending' and p.image_path=proof_marker
  ) then
    return; -- Same upload can be retried after an ambiguous response.
  end if;
  if mission_status is null or mission_status not in ('open','rejected') then
    raise exception 'Diese Mission kann keinen neuen Nachweis erhalten.';
  end if;
  select o.metadata ->> 'mimetype', o.metadata ->> 'size'
    into object_mime, object_size
    from storage.objects o where o.bucket_id='bodyquest-mission-videos'
      and o.name=p_video_path and o.owner_id=member_id::text;
  if object_mime is null or not (
    (object_mime='video/mp4' and p_video_path like '%.mp4') or
    (object_mime='video/quicktime' and p_video_path like '%.mov') or
    (object_mime='video/webm' and p_video_path like '%.webm')
  ) then raise exception 'Dieses Videoformat wird nicht unterstützt.'; end if;
  if object_size is null or object_size !~ '^[0-9]{1,7}$' then
    raise exception 'Ungültige Videogröße.';
  end if;
  if object_size::integer not between 1 and 6291456 then
    raise exception 'Videos dürfen maximal 6 MB groß sein.';
  end if;

  insert into public.mission_proofs (mission_id,user_id,image_path,status)
    values (p_mission_id,member_id,proof_marker,'pending');
  update public.daily_missions set status='pending' where id=p_mission_id and user_id=member_id;
end;
$$;
revoke all on function public.bq_submit_mission_video(uuid,text) from public, anon, authenticated;
grant execute on function public.bq_submit_mission_video(uuid,text) to authenticated;
commit;
