import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const {PGlite}=await import(process.env.PGLITE_TEST_MODULE||"@electric-sql/pglite");
const db=new PGlite();
const a="11111111-0000-0000-0000-000000000001";
const b="22222222-0000-0000-0000-000000000002";
const admin="66666666-0000-0000-0000-000000000006";
const mission="33333333-0000-0000-0000-000000000003";
const foreign="55555555-0000-0000-0000-000000000005";
const bucket="bodyquest-mission-videos";
const video=(n,user=a,m=mission)=>`${user}/${m}/44444444-0000-0000-0000-${String(n).padStart(12,"0")}.webm`;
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
    grant usage on schema storage to anon,authenticated;
    create table storage.buckets(id text primary key,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    insert into storage.buckets values ('mission-proofs',false,10485760,array['image/jpeg','image/webp','image/png']);
    create table storage.objects(bucket_id text,name text,owner_id text,metadata jsonb);
    alter table storage.objects enable row level security;
    grant select,insert,update,delete on storage.objects to anon,authenticated;
    create policy fixture_broad_storage on storage.objects for all to anon,authenticated using (true) with check(true);
    create table public.daily_missions(id uuid primary key,user_id uuid,status text,xp int);
    create table public.mission_proofs(id bigint generated always as identity,mission_id uuid,user_id uuid,image_path text,status text);
    alter table public.mission_proofs enable row level security;
    grant select,insert,update,delete on public.mission_proofs to anon,authenticated;
    create policy fixture_broad_proof on public.mission_proofs for all to anon,authenticated using (true) with check(true);
    create function public.is_bodyquest_admin() returns boolean language sql stable set search_path='' as $$
      select coalesce(auth.uid()::text='${admin}',false)
    $$;
  `);
  await assert.rejects(() => db.exec(sql), /separate private, video-only 6 MiB bucket/);
  await db.exec("rollback");
  await db.exec(`insert into storage.buckets values ('${bucket}',false,6291456,array['video/mp4','video/quicktime','video/webm']);`);
  await db.query("insert into public.daily_missions values ($1,$2,'open',10),($3,$4,'open',20)",[mission,a,foreign,b]);
  await db.exec(sql);
  const object = (path,owner,type,size,where=bucket) => db.query(
    "insert into storage.objects values ($1,$2,$3,jsonb_build_object('mimetype',$4::text,'size',$5::text))",
    [where,path,owner,type,size]
  );
  for (const [path,owner,type,size] of [
    [video(2),b,"video/webm","1024"],[video(3),a,"image/jpeg","1024"],
    [video(4),a,"video/webm","6291457"],[video(5),a,"video/webm","0"],
    [video(6),a,"video/webm","not-a-number"],[video(7),a,"video/mp4","1024"],[video(8),a,"video/webm",null]
  ]) await object(path,owner,type,size);
  await object(`${a}/${mission}/fixture.png`,a,"image/png","10","mission-proofs");
  const access=async(role,id="")=>{
    await db.exec(`reset role; set role ${role};`);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
  };
  const submit=(path,id=mission)=>db.query("select public.bq_submit_mission_video($1,$2)",[id,path]);
  const objects=async()=> (await db.query("select name from storage.objects where bucket_id=$1 order by name",[bucket])).rows.map(r=>r.name);
  await access("anon");
  await assert.rejects(()=>submit(video(1)),/permission denied/);
  assert.deepEqual(await objects(),[]);
  await assert.rejects(()=>object(video(9),a,"video/webm","1024"),/row-level security/);
  await access("authenticated",b);
  assert.deepEqual(await objects(),[video(2)]);
  await assert.rejects(()=>submit(video(1)),/Ungültiger Videopfad/);
  await assert.rejects(()=>object(video(9,b),b,"video/webm","1024"),/row-level security/);
  await access("authenticated",a);
  await assert.rejects(()=>object(video(9),b,"video/webm","1024"),/row-level security/);
  await assert.rejects(()=>object(video(9,a,foreign),a,"video/webm","1024"),/row-level security/);
  await object(video(1),a,"video/webm","1024");
  assert.equal((await objects()).includes(video(2)),false);
  assert.equal((await db.query("delete from storage.objects where name=$1 returning name",[video(1)])).rows.length,0);
  assert.equal((await db.query("update storage.objects set name='invalid' where name=$1 returning name",[video(1)])).rows.length,0);
  assert.equal((await db.query("select count(*)::int as n from storage.objects where bucket_id='mission-proofs'")).rows[0].n,1);
  await assert.rejects(()=>db.query("insert into public.mission_proofs(mission_id,user_id,image_path,status) values($1,$2,$3,'pending')",
    [mission,a,"@video/"+video(1)]),/row-level security/);
  await assert.rejects(()=>submit(video(2)),/Videoformat/);
  await assert.rejects(()=>submit(video(3)),/Videoformat/);
  await assert.rejects(()=>submit(video(4)),/maximal 6 MB/);
  await assert.rejects(()=>submit(video(5)),/maximal 6 MB/);
  await assert.rejects(()=>submit(video(6)),/Videogröße/);
  await assert.rejects(()=>submit(video(7)),/Videoformat/);
  await assert.rejects(()=>submit(video(8)),/Videogröße/);
  await assert.rejects(()=>submit(video(99)),/Videoformat/);
  await assert.rejects(()=>submit(video(1),foreign),/Ungültiger Videopfad/);
  await assert.rejects(()=>submit(video(1,a,foreign),foreign),/keinen neuen Nachweis/);

  await db.exec("reset role");
  await db.query("update storage.buckets set public = true where id=$1",[bucket]);
  await access("authenticated",a);
  await assert.rejects(()=>submit(video(1)),/Videospeicher nicht verfügbar/);
  await db.exec("reset role");
  await db.query("update storage.buckets set public = false where id=$1",[bucket]);
  await access("authenticated",a);
  await submit(video(1));
  await submit(video(1)); // Same photo/video retry does not duplicate rows or grant XP.
  await assert.rejects(()=>object(video(10),a,"video/webm","1024"),/row-level security/);
  await assert.rejects(()=>submit(video(9)),/keinen neuen Nachweis/);
  assert.equal((await db.query("delete from public.mission_proofs where image_path=$1 returning id",["@video/"+video(1)])).rows.length,0);
  await access("authenticated",admin);
  assert.ok((await objects()).includes(video(1)));
  await db.exec("reset role");
  assert.deepEqual((await db.query("select mission_id,user_id,image_path,status from public.mission_proofs")).rows,[
    {mission_id:mission,user_id:a,image_path:"@video/"+video(1),status:"pending"}
  ]);
  assert.deepEqual((await db.query("select status,xp from public.daily_missions order by id")).rows,
    [{status:"pending",xp:10},{status:"open",xp:20}]);
  console.log("Isolated SQL: separate private Storage, owner/admin/anon guards, MIME and size, mission lock, idempotent retry, no foreign mission or XP changes; existing photo bucket unchanged.");
} finally {
  await db.close();
}
