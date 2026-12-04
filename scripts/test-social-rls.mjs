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
    create table public.profiles(id uuid primary key,is_public boolean,show_in_leaderboard boolean, fixture_top boolean);
    insert into profiles values ('${a}',true,true,true), ('${b}',true,true,true);
    create function public.get_bodyquest_leaderboard()
      returns table(user_id uuid) language sql stable security definer set search_path = '' as $$
        select id from public.profiles where fixture_top and is_public and show_in_leaderboard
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
  for (const flag of ["is_public","show_in_leaderboard","fixture_top"]) {
    await db.exec("reset role");
    await db.query(`update public.profiles set ${flag}=false where id=$1`,[a]);
    await role("authenticated",b);
    assert.deepEqual(await published(a),[],flag);
    await db.exec("reset role");
    await db.query(`update public.profiles set ${flag}=true where id=$1`,[a]);
  }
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
