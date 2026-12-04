import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const {PGlite}=await import(process.env.PGLITE_TEST_MODULE||"@electric-sql/pglite");
const db=new PGlite();
const a="11111111-0000-0000-0000-000000000001";
const b="22222222-0000-0000-0000-000000000002";
const mission="33333333-0000-0000-0000-000000000003";
const video=(n,user=a)=>`${user}/${mission}/44444444-0000-0000-0000-${String(n).padStart(12,"0")}.webm`;
const sql=await readFile(new URL("../supabase/migrations/20261204114500_bodyquest_mission_videos.sql",import.meta.url),"utf8");
try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    grant usage on schema auth to anon,authenticated;
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
    create schema storage;
    create table storage.buckets(id text primary key,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    insert into storage.buckets values ('mission-proofs',false,10485760,array['image/jpeg','image/webp','image/png']);
    create table storage.objects(bucket_id text,name text,owner_id text,metadata jsonb);
    create table public.fixture_submissions(mission uuid,path text,uid uuid);
    create function public.submit_mission_proof(p_mission_id uuid,p_image_path text) returns void
    language sql volatile security definer set search_path='' as $$
      insert into public.fixture_submissions values (p_mission_id,p_image_path,auth.uid())
    $$;
  `);
  await assert.rejects(() => db.exec(sql), /video types or limit are not yet configured/);
  await db.exec("rollback");
  await db.exec("update storage.buckets set file_size_limit=26214400,allowed_mime_types=allowed_mime_types || array['video/mp4','video/quicktime','video/webm'];");
  await db.exec(sql);
  for (const [path,owner,type,size] of [[video(1),a,"video/webm",1024],[video(2),b,"video/webm",1024],[video(3),a,"image/jpeg",1024],[video(4),a,"video/webm",26214401]]){
    await db.query("insert into storage.objects values ('mission-proofs',$1,$2,jsonb_build_object('mimetype',$3::text,'size',$4::integer))",[path,owner,type,size]);
  }
  const access=async(role,id="")=>{
    await db.exec(`reset role; set role ${role};`);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
  };
  const submit=(path)=>db.query("select public.bq_submit_mission_video($1,$2)",[mission,path]);
  await access("anon");
  await assert.rejects(()=>submit(video(1)),/permission denied/);
  await access("authenticated",b);
  await assert.rejects(()=>submit(video(1)),/Ungültiger Videopfad/);
  await access("authenticated",a);
  await assert.rejects(()=>submit(video(2)),/Videoformat/);
  await assert.rejects(()=>submit(video(3)),/Videoformat/);
  await assert.rejects(()=>submit(video(4)),/maximal 25 MB/);
  await assert.rejects(()=>submit(video(8)),/Videoformat/);
  await submit(video(1));
  await db.exec("reset role");
  const rows=(await db.query("select * from public.fixture_submissions")).rows;
  assert.deepEqual(rows,[{mission,path:video(1),uid:a}]);
  console.log("Isolated SQL: private bucket and size preflight, anonymous denied, cross-account blocked, invalid MIME/limit denied, valid owner routes to legacy writer.");
} finally {
  await db.close();
}
