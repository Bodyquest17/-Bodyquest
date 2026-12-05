import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {PGlite} from "@electric-sql/pglite";

const db = new PGlite();
const [admin,alice,bob,late] = Array.from({length:4},(_,i)=>`00000000-0000-4000-8000-00000000000${i+1}`);
async function query(sql, params=[]) { return (await db.query(sql,params)).rows; }
async function role(name, uid="") {
  await db.exec("reset role");
  await query("select set_config('request.jwt.claim.sub',$1,false)",[uid]);
  await db.exec(`set role ${name}`);
}
await db.exec(`create role anon; create role authenticated;
  create schema auth; grant usage on schema auth to public;
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
  create table public.profiles(id uuid primary key, username text);
  create table public.bodyquest_admins(user_id uuid primary key references public.profiles(id));
  alter table public.bodyquest_admins enable row level security;
  create function public.is_bodyquest_admin() returns boolean language sql stable security definer set search_path = '' as $$
    select exists (select 1 from public.bodyquest_admins where user_id=auth.uid()) $$;`);
const migration=await readFile(new URL("../supabase/migrations/20261204231000_bodyquest_postfach.sql",import.meta.url),"utf8");
await db.exec("grant update(user_id) on public.bodyquest_admins to authenticated");
await assert.rejects(db.exec(migration), /registry writable/);
await db.exec("rollback; revoke update(user_id) on public.bodyquest_admins from authenticated;");
await db.exec(migration);
await query("insert into public.profiles values ($1,'Admin'),($2,'Alice'),($3,'Bob')",[admin,alice,bob]);

await role("anon");
for(const call of ["bq_mail_status()", "bq_mail_thread()", "bq_mail_announcements()", "bq_mail_send('hi')", "bq_mail_broadcast('hi')", "bq_mail_athletes()"]){
  await assert.rejects(query("select * from public."+call), {code:"42501"});
}
await role("authenticated",alice);
assert.deepEqual(await query("select * from public.bq_mail_status()"),[{is_admin:false,is_active:false}]);
await assert.rejects(query("select public.bq_mail_send('Hi')"),{code:"55000"});
await db.exec("reset role");
await query("insert into public.bodyquest_admins values ($1)", [admin]);
await role("authenticated",admin);
assert.deepEqual(await query("select * from public.bq_mail_status()"),[{is_admin:true,is_active:false}]);
await assert.rejects(query("select public.bq_mail_broadcast('Ausgeschaltet')"),{code:"55000"});
await assert.rejects(query("update bq_mail_private.settings set enabled=true"),{code:"42501"});
await db.exec("reset role; update bq_mail_private.settings set enabled=true where singleton;");

await role("authenticated",alice);
assert.deepEqual(await query("select * from public.bq_mail_status()"),[{is_admin:false,is_active:true}]);
await assert.rejects(query("select * from public.bq_mail_thread($1)",[bob]), {code:"42501"});
await assert.rejects(query("select public.bq_mail_send('no',$1)",[alice]), {code:"42501"});
await assert.rejects(query("select public.bq_mail_send('no',$1)",[bob]), {code:"42501"});
await assert.rejects(query("select public.bq_mail_broadcast('no')"), {code:"42501"});
await assert.rejects(query("select * from public.bq_mail_athletes()"), {code:"42501"});
await assert.rejects(query("select * from bq_mail_private.messages"), {code:"42501"});
await assert.rejects(query("insert into public.bodyquest_admins values ($1)",[alice]), {code:"42501"});
await assert.rejects(query("select public.bq_mail_send($1)",[" \t \n "]), {code:"22023"});
await assert.rejects(query("select public.bq_mail_send($1)",["a".repeat(2001)]), {code:"22023"});
await query("select public.bq_mail_send('Hallo Team')");
assert.deepEqual(await query("select body, from_team from public.bq_mail_thread()"),[{body:"Hallo Team",from_team:false}]);

await role("authenticated",admin);
assert.equal((await query("select * from public.bq_mail_status()"))[0].is_admin,true);
assert.deepEqual((await query("select display_name from public.bq_mail_athletes()")).map(x=>x.display_name),["Alice","Bob"]);
assert.deepEqual(await query("select display_name from public.bq_mail_athletes('Bo')"),[{display_name:"Bob"}]);
assert.deepEqual(await query("select body from public.bq_mail_thread($1)",[alice]),[{body:"Hallo Team"}]);
await query("select public.bq_mail_send('Antwort',$1)",[alice]);
await query("select public.bq_mail_send('Proaktiv',$1)",[bob]);
assert.deepEqual(await query("select public.bq_mail_broadcast('Guten Morgen') as n"),[{n:2}]);
await assert.rejects(query("select public.bq_mail_broadcast('Guten Morgen')"), {code:"P0001"});

await role("authenticated",bob);
assert.deepEqual(await query("select body from public.bq_mail_thread()"),[{body:"Proaktiv"}]);
assert.deepEqual(await query("select body from public.bq_mail_announcements()"),[{body:"Guten Morgen"}]);
await role("authenticated",alice);
assert.deepEqual(await query("select body from public.bq_mail_announcements()"),[{body:"Guten Morgen"}]);
assert.deepEqual(await query("select body,from_team from public.bq_mail_thread()"),[
  {body:"Antwort",from_team:true},{body:"Hallo Team",from_team:false}
]);
assert.deepEqual(await query("select body from public.bq_mail_thread(null,(select max(id) from public.bq_mail_thread()))"),[{body:"Hallo Team"}]);
for(let i=0;i<4;i++) await query("select public.bq_mail_send('weitere Nachricht')");
await assert.rejects(query("select public.bq_mail_send('zu schnell')"), {code:"P0001"});
await db.exec("reset role");
await query("insert into public.profiles values ($1,'Später')",[late]);
await role("authenticated",late);
assert.deepEqual(await query("select * from public.bq_mail_announcements()"),[]);
assert.deepEqual(await query("select * from public.bq_mail_thread()"),[]);
await db.exec("reset role; update bq_mail_private.settings set enabled=false where singleton;");
await role("authenticated",alice);
assert.deepEqual(await query("select * from public.bq_mail_status()"),[{is_admin:false,is_active:false}]);
await assert.rejects(query("select public.bq_mail_send('Rollback darf nicht senden')"),{code:"55000"});
assert.equal((await query("select count(*)::int as n from public.bq_mail_thread()"))[0].n,6);
await role("authenticated",admin);
await assert.rejects(query("select public.bq_mail_send('Rollback darf nicht senden',$1)",[alice]),{code:"55000"});
await assert.rejects(query("select public.bq_mail_broadcast('Rollback darf nicht senden')"),{code:"55000"});
await db.close();
console.log("BodyQuest mail SQL verified: privacy, role checks, two-way direct messages, broadcast audience, pagination, rate limit.");
