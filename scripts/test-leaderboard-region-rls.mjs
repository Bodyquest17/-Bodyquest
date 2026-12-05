import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {GERMAN_REGIONS} from "../lib/leaderboardRegion.mjs";
const {PGlite}=await import(process.env.PGLITE_TEST_MODULE||"@electric-sql/pglite");
const a="00000000-0000-4000-8000-000000000001";
const b="00000000-0000-4000-8000-000000000002";
const db=new PGlite();

try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    grant usage on schema auth to anon,authenticated;
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    create table public.profiles(id uuid primary key,is_public boolean,show_in_leaderboard boolean,username text,total_xp int);
    insert into public.profiles values ('${a}',true,true,'Alpha',7), ('${b}',true,true,'Beta',5);
    create function public.get_bodyquest_leaderboard() returns table(user_id uuid)
    language sql stable security definer set search_path = '' as $$
      select p.id from public.profiles p where p.show_in_leaderboard is true and p.username is not null and auth.uid() is not null
      order by p.total_xp desc,p.id limit 100
    $$;
  `);
  await db.exec(await readFile(new URL("../docs/schema/bodyquest-leaderboard-region.DRAFT.sql",import.meta.url),"utf8"));
  async function role(role,id=""){
    await db.exec(`reset role; set role ${role}`);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
  }
  const owner=async()=>(await db.query("select * from public.bq_get_my_leaderboard_region()")).rows;
  const save=(region,share)=>db.query("select public.bq_set_my_leaderboard_region($1,$2)",[region,share]);
  const published=async(id)=>(await db.query("select * from public.bq_get_athlete_leaderboard_region($1)",[id])).rows;
  await role("authenticated",a);
  await assert.rejects(owner);
  await assert.rejects(()=>save("NW",true));
  assert.deepEqual(await published(a),[]);
  await assert.rejects(()=>db.exec("update bq_region_private.settings set enabled=true"));
  await db.exec("reset role; update bq_region_private.settings set enabled=true");
  await role("authenticated",a);
  assert.deepEqual(await owner(),[]);
  for(const region of Object.keys(GERMAN_REGIONS)) {
    await save(region,false);
    assert.deepEqual(await owner(),[{region_code:region,share_region:false}]);
  }
  for(const option of [["Essen",true],["45127",true],["NW ",false],["DE-NW",false],[null,true],["NW",null]])
    await assert.rejects(()=>save(...option));
  await save("NW",false);
  await role("authenticated",b);
  assert.deepEqual(await owner(),[],"own RPC cannot be redirected to another profile");
  assert.deepEqual(await published(a),[],"separate opt-in defaults off");
  assert.deepEqual((await db.query("select * from bq_region_private.read_shared($1)",[a])).rows,[],"direct protected helper cannot bypass opt-in");
  await assert.rejects(()=>db.exec("select * from bq_region_private.regions"));
  await assert.rejects(()=>db.exec("insert into bq_region_private.regions values ('"+a+"','BB',true)"));
  await save("BB",false);
  await role("authenticated",a);
  assert.deepEqual(await owner(),[{region_code:"NW",share_region:false}]);
  await save("NW",true);
  await role("authenticated",b);
  assert.deepEqual(await published(a),[{region_code:"NW"}],"sole field for eligible peers");
  assert.deepEqual(await published(b),[]);
  for(const flag of ["is_public","show_in_leaderboard"]){
    await db.exec("reset role");
    await db.query(`update public.profiles set ${flag}=false where id=$1`,[a]);
    await role("authenticated",b);
    assert.deepEqual(await published(a),[],flag);
    await role("authenticated",a);
    await assert.rejects(()=>save("SN",true),flag);
    await db.exec("reset role");
    await db.query(`update public.profiles set ${flag}=true where id=$1`,[a]);
  }
  await db.exec(`insert into public.profiles select ('10000000-0000-4000-8000-' || lpad(i::text,12,'0'))::uuid,true,true,'Fixture '||i,100 from generate_series(1,100) i;`);
  await role("authenticated",b);
  assert.deepEqual(await published(a),[],"outside Top 100");
  await db.exec("reset role; delete from public.profiles where username like 'Fixture %'");
  await role("anon");
  await assert.rejects(()=>published(a));
  await assert.rejects(()=>db.query("select * from bq_region_private.read_shared($1)",[a]));
  await assert.rejects(owner);
  await assert.rejects(()=>save("NW",false));
  await role("authenticated");
  await assert.rejects(owner);
  await assert.rejects(()=>save("NW",false));
  assert.deepEqual(await published(a),[]);
  await role("authenticated",a);
  await save("NW",false);
  await role("authenticated",b);
  assert.deepEqual(await published(a),[],"revocation");
  await role("authenticated",a);
  await save(null,false);
  assert.deepEqual(await owner(),[],"delete option");
  await save("NW",true);
  await db.exec("reset role; update bq_region_private.settings set enabled=false");
  await role("authenticated",b);
  assert.deepEqual(await published(a),[],"kill switch hides existing opt-in");
  await assert.rejects(()=>save("SH",false));
  await db.exec("reset role; update bq_region_private.settings set enabled=true");
  await db.query("delete from public.profiles where id=$1",[a]);
  assert.deepEqual((await db.query("select user_id from bq_region_private.regions where user_id=$1",[a])).rows,[],"account deletion cascades");
  assert.deepEqual((await db.query("select p.prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'bq_%leaderboard_region'")).rows,[{prosecdef:false},{prosecdef:false},{prosecdef:false}]);
  console.log("Region draft SQL: off switch, strict 16-region allowlist, owner isolation, no private schema grants, exact public payload, auth, opt-in, both visibility flags, Top 100, revocation and deletion verified.");
} finally {
  await db.close();
}
