-- Preserve the existing photo RPC, proof statuses and private storage policies.
begin;

do $$
begin
  if not exists (select 1 from storage.buckets where id = 'mission-proofs' and public = false) then
    raise exception 'BodyQuest requires the existing private mission-proofs bucket before enabling videos';
  end if;
  if pg_catalog.to_regprocedure('public.submit_mission_proof(uuid,text)') is null then
    raise exception 'BodyQuest requires the existing submit_mission_proof(uuid,text) RPC';
  end if;
end;
$$;

update storage.buckets
set allowed_mime_types = case when allowed_mime_types is null then null else
  array(select distinct unnest(allowed_mime_types || array['video/mp4', 'video/quicktime', 'video/webm']))
end,
file_size_limit = case when file_size_limit is null then null else greatest(file_size_limit, 26214400) end
where id = 'mission-proofs' and public = false;

create function public.bq_submit_mission_video(p_mission_id uuid, p_video_path text)
returns void language plpgsql security invoker set search_path = '' as $$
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
  from storage.objects as o where o.bucket_id = 'mission-proofs' and o.name = p_video_path;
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
  perform public.submit_mission_proof(p_mission_id, p_video_path);
end;
$$;

revoke all on function public.bq_submit_mission_video(uuid, text) from public, anon, authenticated;
grant execute on function public.bq_submit_mission_video(uuid, text) to authenticated;
commit;
