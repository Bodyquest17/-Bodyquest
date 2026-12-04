import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const { PGlite } = await import(process.env.PGLITE_TEST_MODULE || "@electric-sql/pglite");
const a = "00000000-0000-4000-8000-000000000001";
const b = "00000000-0000-4000-8000-000000000002";
const db = new PGlite();

try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    grant usage on schema auth to anon,authenticated;
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    create table public.profiles(id uuid primary key,is_public boolean,show_in_leaderboard boolean,username text,avatar_url text,level integer,total_xp integer);
    insert into profiles values ('${a}',true,true,'Alpha',null,1,7), ('${b}',true,true,'Beta',null,1,5);
    create function public.get_bodyquest_leaderboard()
      returns table(user_id uuid,username text,avatar_url text,level integer,total_xp integer)
      language sql stable security definer set search_path = '' as $$
        select p.id,p.username::text,p.avatar_url::text,p.level::integer,p.total_xp::integer
        from public.profiles p where p.show_in_leaderboard is true and p.username is not null and auth.uid() is not null
        order by p.total_xp desc,p.level desc,p.id limit 100
      $$;
  `);
  await db.exec(await readFile(new URL("../supabase/migrations/20261204150000_bodyquest_social_links.sql",import.meta.url), "utf8"));
  async function role(role, id = "") {
    await db.exec(`reset role; set role ${role};`);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
  }
  async function published(id) {
    return (await db.query("select * from public.bq_get_athlete_social_links($1)",[id])).rows;
  }
  await role("authenticated", a);
  await db.query("insert into public.bq_profile_social_links (user_id,instagram,tiktok,linkedin,share_linkedin) values ($1,'ig.fixture','tt.fixture','fixture-bq',true)",[a]);
  assert.equal((await db.query("select count(*)::int as n from public.bq_profile_social_links")).rows[0].n,1);
  await assert.rejects(() => db.query("insert into public.bq_profile_social_links(user_id,instagram) values($1,'not-owner')",[b]));
  await assert.rejects(() => db.query("update public.bq_profile_social_links set instagram='https://invalid/' where user_id=$1",[a]));
  await role("authenticated", b);
  assert.deepEqual((await db.query("select * from public.bq_profile_social_links")).rows, []);
  assert.equal((await db.query("update public.bq_profile_social_links set share_instagram=true where user_id=$1 returning user_id",[a])).rows.length,0);
  assert.deepEqual(await published(a),[{instagram:null,tiktok:null,linkedin:"fixture-bq"}]);
  await role("anon");
  await assert.rejects(() => published(a));
  await assert.rejects(() => db.query("select * from public.bq_profile_social_links"));
  await role("authenticated");
  assert.deepEqual(await published(a),[]);
  for (const flag of ["is_public","show_in_leaderboard"]) {
    await db.exec("reset role");
    await db.query(`update public.profiles set ${flag}=false where id=$1`,[a]);
    await role("authenticated",b);
    assert.deepEqual(await published(a),[],flag);
    await db.exec("reset role");
    await db.query(`update public.profiles set ${flag}=true where id=$1`,[a]);
  }
  await db.exec("reset role");
  await db.exec("insert into public.profiles select ('10000000-0000-4000-8000-' || lpad(i::text,12,'0'))::uuid,true,true,'Fixture '||i,null,1,100 from generate_series(1,100) i;");
  await role("authenticated",b);
  assert.deepEqual(await published(a),[], "outside Top 100");
  assert.deepEqual((await db.query("select * from bq_profile_private.shared_social($1)",[a])).rows,[], "helper also enforces Top 100");
  await db.exec("reset role; delete from public.profiles where username like 'Fixture %';");
  await role("authenticated",a);
  await db.query("update public.bq_profile_social_links set share_linkedin=false where user_id=$1",[a]);
  await role("authenticated",b);
  assert.deepEqual(await published(a),[]);
  await role("authenticated",a);
  await db.query("delete from public.bq_profile_social_links where user_id=$1",[a]);
  assert.deepEqual((await db.query("select * from public.bq_profile_social_links")).rows,[]);
  console.log("Local SQL: owner write/read/delete, others cannot read raw or write, anonymous blocked, individual opt-in, profile visibility, ranking and Top 100 checked.");
} finally {
  await db.close();
}
