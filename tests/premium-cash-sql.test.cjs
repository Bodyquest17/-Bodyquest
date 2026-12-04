const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { PGlite } = require("@electric-sql/pglite");

const admin = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const member = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const other = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const early = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const request = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const next = "ffffffff-ffff-4fff-8fff-ffffffffffff";
const yearly = "88888888-8888-4888-8888-888888888888";
const expired = "00000000-0000-4000-8000-000000000000";
const migration = fs.readFileSync(path.join(__dirname, "../supabase/migrations/20261204120000_bodyquest_premium_cash_v2.sql"), "utf8");

test("premium cash SQL: exact plans, permission and binding, renewal and legacy access", async t => {
  const d = new PGlite();
  t.after(() => d.close());
  await d.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated;
    CREATE SCHEMA auth; GRANT USAGE ON SCHEMA auth TO authenticated;
    CREATE TABLE auth.users(id uuid PRIMARY KEY);
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
      SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    CREATE TABLE public.profiles(id uuid PRIMARY KEY REFERENCES auth.users, level integer);
    INSERT INTO auth.users VALUES ('${admin}'),('${member}'),('${other}'),('${early}');
    INSERT INTO public.profiles VALUES ('${admin}',10),('${member}',6),('${other}',8),('${early}',5);
    CREATE FUNCTION public.is_bodyquest_admin() RETURNS boolean LANGUAGE sql STABLE AS $$SELECT auth.uid()='${admin}'$$;
    CREATE TABLE public.fixture_legacy_premium(user_id uuid, until timestamptz);
    CREATE FUNCTION public.bq_my_premium_status()
    RETURNS TABLE(is_premium boolean, premium_until timestamptz)
    LANGUAGE sql STABLE SECURITY DEFINER AS $$
      SELECT until > now(), until FROM public.fixture_legacy_premium WHERE user_id = auth.uid()
    $$;
    CREATE FUNCTION public.bq_redeem_premium_code(p_code text) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;
    CREATE FUNCTION public.arena_has_access() RETURNS boolean LANGUAGE sql STABLE AS $$SELECT auth.uid()='${other}'$$;
    CREATE FUNCTION public.arena_complete_session(p_e jsonb, p_id uuid) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER AS $$BEGIN
      IF exists(select 1 from public.profiles p where p.id=auth.uid() and p.level >= 5)
         AND NOT public.arena_has_access() THEN RAISE EXCEPTION 'Freischaltung erforderlich'; END IF;
      RETURN '{}'::jsonb;
    END$$;
    SELECT set_config('request.jwt.claim.sub','${other}',false);
    SELECT public.arena_complete_session('[]'::jsonb,'${other}');
  `);
  const [{ oid: legacyGatekeeperOid }] = (await d.query("SELECT 'public.arena_has_access()'::regprocedure::oid AS oid")).rows;
  await d.exec(migration);
  const [{ oid: activeGatekeeperOid }] = (await d.query("SELECT 'public.arena_has_access()'::regprocedure::oid AS oid")).rows;
  assert.equal(activeGatekeeperOid, legacyGatekeeperOid);
  // Handle an accidental rerun safely; the original arena function stays preserved.
  await d.exec(migration);
  async function user(id, role = "authenticated") {
    await d.exec(`RESET ROLE; SET ROLE ${role};`);
    await d.query("SELECT set_config('request.jwt.claim.sub', $1, false)", [id]);
  }
  async function sql(statement, args = []) { return (await d.query(statement, args)).rows; }
  const issue = (u, n, p, req) => sql("SELECT * FROM public.bq_create_premium_code_v2($1,$2,$3,$4,null)", [u,n,p,req]);
  const redeem = async code => (await sql("SELECT public.bq_redeem_premium_code_v2($1) AS redeemed", [code]))[0].redeemed;
  const permitted = async () => (await sql("SELECT public.arena_has_access() AS permitted"))[0].permitted;

  await user("", "anon");
  await assert.rejects(sql("SELECT * FROM public.bq_premium_cash_plans_v2()"), { code: "42501" });
  await assert.rejects(sql("SELECT public.bq_premium_min_level_v2()"), { code: "42501" });
  await user(early);
  assert.equal((await sql("SELECT public.bq_premium_min_level_v2() AS min_level"))[0].min_level, 6);
  assert.equal(await permitted(), true);
  assert.deepEqual(await sql("SELECT is_premium, premium_until FROM public.bq_my_premium_status_v2()"), [{ is_premium: false, premium_until: null }]);
  await sql("SELECT public.arena_complete_session('[]'::jsonb,$1)", [early]);
  await user(member);
  assert.deepEqual(await sql("SELECT * FROM public.bq_premium_cash_plans_v2()"), [
    { months: 3, amount_cents: 9999 }, { months: 6, amount_cents: 34999 }, { months: 12, amount_cents: 49999 },
  ]);
  assert.equal(await permitted(), false);
  await assert.rejects(issue(member, 3, 9999, request), { code: "42501" });
  await assert.rejects(sql("SELECT * FROM public.bq_premium_cash_codes_v2"), { code: "42501" });
  await assert.rejects(sql("SELECT * FROM public.bq_premium_entitlements_v2"), { code: "42501" });
  await user(admin);
  await assert.rejects(issue(member, 3, 9998, request), { code: "22023" });
  await assert.rejects(issue(early, 3, 9999, request), { code: "22023" });
  const [first] = await issue(member, 3, 9999, request);
  assert.match(first.code, /^BQ2-[A-F0-9]{32}$/);
  assert.equal(first.amount_cents,9999);
  assert.equal(first.duration_months,3);
  await assert.rejects(issue(member, 3, 9999, request), { code: "23505" });
  const [renew] = await issue(member, 6, 34999, next);
  await assert.rejects(issue(member, 6, 29900, yearly), { code: "22023" });
  await assert.rejects(issue(member, 12, 49900, yearly), { code: "22023" });
  const [annual] = await issue(member, 12, 49999, yearly);
  assert.equal(annual.duration_months, 12);
  assert.equal(annual.amount_cents, 49999);
  const [old] = await issue(member, 12, 49999, expired);
  await user(other);
  assert.equal(await permitted(), true);
  assert.equal(await redeem(first.code), false);
  await d.exec("RESET ROLE");
  // Include a legacy active expiry on a month-end to exercise calendar-month/DST handling.
  await d.exec(`INSERT INTO public.fixture_legacy_premium VALUES ('${member}','2099-01-31 16:00:00+01');
    UPDATE public.bq_premium_cash_codes_v2 SET expires_at = now() - interval '1 minute' WHERE request_id = '${expired}';`);
  await user(member);
  assert.equal(await redeem(old.code), false);
  assert.equal(await redeem(first.code.toLowerCase()), true);
  assert.equal(await redeem(first.code), false);
  assert.equal(await redeem(renew.code), true);
  const [status] = await sql(`
    SELECT is_premium, to_char(premium_until AT TIME ZONE 'Europe/Berlin','YYYY-MM-DD HH24:MI') AS berlin
    FROM public.bq_my_premium_status_v2()
  `);
  assert.deepEqual(status, { is_premium: true, berlin: "2099-10-30 16:00" });
  assert.equal(await redeem(annual.code), true);
  const [annualStatus] = await sql(`
    SELECT to_char(premium_until AT TIME ZONE 'Europe/Berlin','YYYY-MM-DD HH24:MI') AS berlin
    FROM public.bq_my_premium_status_v2()
  `);
  assert.equal(annualStatus.berlin, "2100-10-30 16:00");
  assert.equal(await permitted(), true);
  await d.exec(`RESET ROLE; DELETE FROM public.fixture_legacy_premium WHERE user_id='${member}';`);
  await user(member);
  assert.equal(await permitted(), true);
  await sql("SELECT public.arena_complete_session('[]'::jsonb,$1)", [member]);
  await d.exec(`RESET ROLE; UPDATE public.bq_premium_entitlements_v2
    SET premium_until=now() - interval '1 minute' WHERE user_id='${member}';`);
  await user(member);
  assert.equal(await permitted(), false);
  await assert.rejects(sql("SELECT public.arena_complete_session('[]'::jsonb,$1)", [member]), /Freischaltung erforderlich/);
});
