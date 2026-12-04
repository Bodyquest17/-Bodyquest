-- Preserve the existing photo RPC, proof statuses and private storage policies.
begin;
set local lock_timeout = '3s';

do $$
begin
  if not exists (select 1 from storage.buckets where id = 'mission-proofs' and public = false) then
    raise exception 'BodyQuest requires the existing private mission-proofs bucket before enabling videos';
  end if;
  if not exists (
    select 1 from storage.buckets where id='mission-proofs' and public=false
      and (file_size_limit is null or file_size_limit >= 26214400)
      and (allowed_mime_types is null or allowed_mime_types @> array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm']::text[])
  ) then
    raise exception 'BodyQuest video types or limit are not yet configured for the private bucket';
  end if;
  if pg_catalog.to_regprocedure('public.submit_mission_proof(uuid,text)') is null then
    raise exception 'BodyQuest requires the existing submit_mission_proof(uuid,text) RPC';
  end if;
end;
$$;

-- Configure types/size through the supported Storage dashboard/API, not via a metadata UPDATE.
create schema bq_proof_private;
revoke all on schema bq_proof_private from public, anon, authenticated;
grant usage on schema bq_proof_private to authenticated;

-- This narrow helper checks a single authenticated owner's object even when the bucket RLS grants only upload.
create function bq_proof_private.assert_own_mission_video(p_mission_id uuid, p_video_path text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  object_mime text;
  object_size text;
begin
  if member_id is null or p_mission_id is null or p_video_path is null then
    raise exception 'Anmeldung und Mission erforderlich.';
  end if;
  if p_video_path !~ ('^' || member_id::text || '/' || p_mission_id::text ||
     '/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.](mp4|mov|webm)$') then
    raise exception 'Ungültiger Videopfad.';
  end if;
  if not exists (select 1 from storage.buckets where id = 'mission-proofs' and public = false) then
    raise exception 'Videospeicher nicht verfügbar.';
  end if;
  select o.metadata ->> 'mimetype', o.metadata ->> 'size'
  into object_mime, object_size
  from storage.objects as o
  where o.bucket_id = 'mission-proofs' and o.name = p_video_path and o.owner_id = member_id::text;
  if object_mime is null or not (
    (object_mime = 'video/mp4' and p_video_path like '%.mp4') or
    (object_mime = 'video/quicktime' and p_video_path like '%.mov') or
    (object_mime = 'video/webm' and p_video_path like '%.webm')
  ) then raise exception 'Dieses Videoformat wird nicht unterstützt.'; end if;
  if object_size is null or object_size !~ '^[0-9]{1,8}$' then
    raise exception 'Ungültige Videogröße.';
  end if;
  if object_size::integer not between 1 and 26214400 then
    raise exception 'Videos dürfen maximal 25 MB groß sein.';
  end if;
end;
$$;

revoke all on function bq_proof_private.assert_own_mission_video(uuid, text) from public, anon, authenticated;
grant execute on function bq_proof_private.assert_own_mission_video(uuid, text) to authenticated;

-- The existing proof writer keeps the same caller privileges as the photo flow.
create function public.bq_submit_mission_video(p_mission_id uuid, p_video_path text)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform bq_proof_private.assert_own_mission_video(p_mission_id, p_video_path);
  perform public.submit_mission_proof(p_mission_id, p_video_path);
end;
$$;

revoke all on function public.bq_submit_mission_video(uuid, text) from public, anon, authenticated;
grant execute on function public.bq_submit_mission_video(uuid, text) to authenticated;
commit;
