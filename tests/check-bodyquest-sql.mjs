import { readFile } from "node:fs/promises";
const { PGlite } = await import(process.env.PGLITE_MODULE || "@electric-sql/pglite");
import assert from 'node:assert/strict';
const db = await PGlite.create();
const member1 = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const member2 = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const admin = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const mission = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const fileId = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
const pw = (uid, ex) => uid+'/'+mission+'/'+fileId+'.'+ex;
await db.exec(
"create role anon; create role authenticated; create schema auth; create schema storage; grant usage on schema auth to authenticated;" +
"create table auth.users (id uuid primary key);" +
"create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid',true), '')::uuid $$;" +
"create table storage.buckets (id text primary key, public boolean);" +
"insert into storage.buckets values ('mission-proofs',false);" +
"alter table storage.buckets enable row level security;" +
"create table storage.objects (bucket_id text, name text, owner_id text, metadata jsonb, primary key(bucket_id,name));" +
"alter table storage.objects enable row level security;" +
"create table public.proof_test(uid uuid, mission uuid, path text);" +
"create function public.submit_mission_proof(p_mission_id uuid,p_image_path text) returns void language sql security definer as $$ insert into public.proof_test values (auth.uid(),p_mission_id,p_image_path) $$;" +
"create function public.is_bodyquest_admin() returns boolean language sql stable as $$ select auth.uid() = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'::uuid $$;" +
"insert into auth.users values ('" + member1 + "'),('" + member2 + "'),('" + admin + "');"
);
await db.exec(await readFile(new URL("../supabase/migrations/20261204113000_bodyquest_adaptive_quests.sql", import.meta.url), "utf8"));
await db.exec(await readFile(new URL("../supabase/migrations/20261204114500_bodyquest_mission_videos.sql", import.meta.url), "utf8"));
const today = (await db.query("select (now() at time zone 'Europe/Berlin')::date::text AS day")).rows[0].day;
const actor=async (uid)=>{await db.exec("reset role; set role authenticated;");await db.query("select set_config('app.uid',$1,false)",[uid]);};
await actor(member1);
assert.equal((await db.query("select public.bq_can_manage_challenges() as allowed")).rows[0].allowed,false);
assert.equal((await db.query("select count(*)::int as n from public.bq_challenge_catalog")).rows[0].n,3);
await db.query("select public.bq_start_challenge('start-7')");
await db.query("select public.bq_start_challenge('start-7')");
await db.query("select public.bq_check_in_quest($1, 'food')",[today]);
await db.query("select public.bq_check_in_quest($1, 'food')",[today]);
await db.query("select public.bq_check_in_quest($1, 'recovery')",[today]);
assert.equal((await db.query("select count(*)::int as n from public.bq_quest_checkins")).rows[0].n,2);
assert.equal((await db.query("select count(*)::int as n from public.bq_challenge_entries")).rows[0].n,1);
assert.equal((await db.query("select cardinality(checked_days) AS n from public.bq_get_challenge_progress()")).rows[0].n,1);
await assert.rejects(db.query("select public.bq_check_in_quest($1::date - 1, 'food')",[today]),/gewechselt/);
await assert.rejects(db.query("insert into public.bq_challenge_catalog (challenge_key,title,description,days,target) values ('member-edit','Member','Unauthorised draft',7,5)"),/row-level security/);
await actor(member2);
assert.equal((await db.query("select count(*)::int as n from public.bq_quest_checkins")).rows[0].n,0);
assert.equal((await db.query("select count(*)::int as n from public.bq_get_challenge_progress()")).rows[0].n,0);
await actor(admin);
await db.query("insert into public.bq_challenge_catalog (challenge_key,title,description,days,target) values ('admin-test','Admin','A draft for testing',7,5)");
await actor(member2);
assert.equal((await db.query("select count(*)::int as n from public.bq_challenge_catalog where challenge_key='admin-test'")).rows[0].n,0);
await assert.rejects(db.query("select public.bq_start_challenge('admin-test')"),/Unbekannte Challenge/);
await actor(admin);
await db.query("update public.bq_challenge_catalog set published=true where challenge_key='admin-test'");
await assert.rejects(db.query("update public.bq_challenge_catalog set target=3 where challenge_key='admin-test'"),/permission denied/);
await actor(member2);
assert.equal((await db.query("select count(*)::int as n from public.bq_challenge_catalog where challenge_key='admin-test'")).rows[0].n,1);
await db.exec("reset role"); 
await db.query("insert into storage.objects values ('mission-proofs',$1,$2,jsonb_build_object('mimetype','video/mp4','size',100))",[pw(member1,"mp4"),member1]);
await db.query("insert into storage.objects values ('mission-proofs',$1,$2,jsonb_build_object('mimetype','video/mp4','size',26214401))",[pw(member1,"mov"),member1]);
await db.query("insert into storage.objects values ('mission-proofs',$1,$2,jsonb_build_object('mimetype','video/webm','size',26214401))",[pw(member1,"webm"),member1]);
await actor(member1);
await db.query("select public.bq_submit_mission_video($1,$2)",[mission,pw(member1,"mp4")]);
await db.query("select public.submit_mission_proof($1,$2)",[mission,pw(member1,"jpg")]);
await assert.rejects(db.query("select public.bq_submit_mission_video($1,$2)",[mission,pw(member1,"mov")]),/Format|format/);
await assert.rejects(db.query("select public.bq_submit_mission_video($1,$2)",[mission,pw(member1,"webm")]),/25 MB/);
await actor(member2);
await assert.rejects(db.query("select public.bq_submit_mission_video($1,$2)",[mission,pw(member1,"mp4")]),/Ungültiger Videopfad/);
await db.exec("reset role"); 
assert.deepEqual((await db.query("select path from public.proof_test order by path")).rows.map(x=>x.path),[pw(member1,"jpg"),pw(member1,"mp4")]);
await db.exec("set role anon");
await assert.rejects(db.query("select public.bq_check_in_quest($1,'food')",[today]),/permission denied/);
console.log("Migrations applied in PGlite; all challenge RLS, idempotency, admin publication, and photo/video security assertions passed.");
await db.close();
