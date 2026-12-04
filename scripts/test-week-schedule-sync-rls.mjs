import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const {PGlite}=await import(process.env.PGLITE_TEST_MODULE||"@electric-sql/pglite");
const db=new PGlite();
const a="11111111-0000-0000-0000-000000000001";
const b="22222222-0000-0000-0000-000000000002";
const revision="33333333-0000-0000-0000-000000000003";
const oldRevision="44444444-0000-0000-0000-000000000003";
const updatedRevision="55555555-0000-0000-0000-000000000003";
const name="public.bq_private_week_schedule_v1";
const week=[{kind:"football",time:"19:00"},{kind:"flexible",time:""},{kind:"other",time:"18:10"},{kind:"recovery",time:""},{kind:"strength",time:"08:00"},{kind:"flexible",time:""},{kind:"flexible",time:""}];
const validB=week.map(slot=>({...slot,time:""}));
const cloneWith=(slot)=>[slot,...week.slice(1)];
const invalid=[
  null,{},[],week.slice(0,6),[...week,...week],
  cloneWith(null),cloneWith("football"),
  cloneWith({kind:"football"}),cloneWith({time:""}),
  cloneWith({kind:"football",time:19}),
  cloneWith({kind:"football",time:"24:00"}),cloneWith({kind:"football",time:"15:60"}),cloneWith({kind:"football",time:"9:00"}),cloneWith({kind:"football",time:"15:00\n"}),
  cloneWith({kind:"recovery",time:"11:00"}),cloneWith({kind:"flexible",time:"09:00"}),
  cloneWith({kind:"basketball",time:""}),cloneWith({kind:"other",time:"",sport:"secret"}),
  cloneWith({kind:"other",time:"",check:"rest"}),cloneWith({kind:"other",time:"",limitations:"private"}),
];
const migration=await readFile(new URL("../docs/sql-preview/20261204172000_bodyquest_week_schedule_sync_preview.sql",import.meta.url),"utf8");
const actor=async(role,id="")=>{
  await db.exec(`reset role; set role ${role};`);
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
};
const put=(owner,value,rev)=>db.query(`insert into ${name}(owner_id,week,revision) values ($1,$2::jsonb,$3) returning week,revision`,[owner,JSON.stringify(value),rev]);
const list=()=>db.query(`select owner_id,week,revision from ${name}`);
const edit=(owner,value,expected,rev)=>db.query(`update ${name} set week=$1::jsonb,revision=$2 where owner_id=$3 and revision=$4 returning week,revision`,[JSON.stringify(value),rev,owner,expected]);
const remove=(owner,expected)=>db.query(`delete from ${name} where owner_id=$1 and revision=$2 returning revision`,[owner,expected]);

try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    grant usage on schema auth to anon,authenticated;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${a}'),('${b}');
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
  `);
  await db.exec(migration);
  await actor("anon");
  await assert.rejects(list,/permission denied/);
  await assert.rejects(()=>put(a,week,revision),/permission denied/);
  await assert.rejects(()=>edit(a,week,oldRevision,revision),/permission denied/);
  await assert.rejects(()=>remove(a,revision),/permission denied/);

  await actor("authenticated");
  assert.deepEqual((await list()).rows,[]);
  await assert.rejects(()=>put(a,week,revision),/row-level security/);

  await actor("authenticated",b);
  await assert.rejects(()=>put(a,week,revision),/row-level security/);
  assert.deepEqual((await put(b,validB,oldRevision)).rows,[{week:validB,revision:oldRevision}]);

  await actor("authenticated",a);
  assert.deepEqual((await list()).rows,[]);
  for(const payload of invalid) await assert.rejects(()=>put(a,payload,revision),/check constraint/);
  const updated=cloneWith({kind:"strength",time:"05:20"});
  assert.deepEqual((await put(a,week,revision)).rows,[{week,revision}]);
  await assert.rejects(()=>put(a,week,revision),/duplicate key/);
  await assert.rejects(()=>db.query(`update ${name} set owner_id=$1`,[b]),/permission denied/);
  await assert.rejects(()=>edit(a,invalid[13],revision,updatedRevision),/check constraint/);
  assert.deepEqual((await edit(a,updated,oldRevision,updatedRevision)).rows,[]);
  assert.deepEqual((await edit(a,updated,revision,updatedRevision)).rows,[{week:updated,revision:updatedRevision}]);
  assert.deepEqual((await edit(b,updated,oldRevision,updatedRevision)).rows,[]);
  assert.deepEqual((await remove(b,oldRevision)).rows,[]);

  await actor("authenticated",b);
  assert.deepEqual((await list()).rows,[{owner_id:b,week:validB,revision:oldRevision}]);
  assert.deepEqual((await remove(a,updatedRevision)).rows,[]);
  await actor("authenticated",a);
  assert.deepEqual((await remove(a,revision)).rows,[]);
  assert.deepEqual((await remove(a,updatedRevision)).rows,[{revision:updatedRevision}]);
  assert.deepEqual((await list()).rows,[]);
  await actor("authenticated",b);
  assert.deepEqual((await list()).rows,[{owner_id:b,week:validB,revision:oldRevision}]);
  await db.exec("reset role");
  await db.query("delete from auth.users where id=$1",[b]);
  await actor("authenticated",b);
  assert.deepEqual((await list()).rows,[]);
  console.log("Isolated PGlite: owner-only create/read/edit/delete, RLS on non-owned rows, anon denied, malformed/privacy fields rejected, stale revisions and account deletion verified.");
} finally { await db.close(); }
