import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import test from "node:test";

const modulePath = process.env.PGLITE_MODULE;
if (!modulePath) throw new Error("Point PGLITE_MODULE at a locally installed, pinned PGlite index.js");
const { PGlite } = await import(pathToFileURL(modulePath));
const sql = await readFile(new URL("../../supabase/staging/bq-crm-telegram-connection.sql", import.meta.url), "utf8");
const first = "00000000-0000-4000-8000-000000000001";
const other = "00000000-0000-4000-8000-000000000002";
const a = "00000000-0000-4000-8000-000000000003";
const b = "00000000-0000-4000-8000-000000000004";
const hash = "a".repeat(64);
const hashB = "b".repeat(64);
const chat = "987";

test("private SQL denies application access and enforces full lifecycle", async () => {
  const db = new PGlite();
  try {
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    await db.exec(sql);
    const call = async (fn,params) => {
      const ph=params.map((_,i)=>"$"+(i+1)).join(",");
      return (await db.query("select * from bq_crm_private."+fn+"("+ph+")",params)).rows;
    };
    const flag=async(fn,...params)=>(await call(fn,params))[0][fn];
    assert.deepEqual(await call("status",[first]),[{state:"disconnected",binding_id:null,pending_id:null,expires_at:null}]);
    for (const role of ["anon","authenticated","service_role"]) {
      const {rows:[r]}=await db.query(`select has_schema_privilege($1,'bq_crm_private','usage') as schema,
        has_table_privilege($1,'bq_crm_private.connection','select') as direct,
        has_function_privilege($1,'bq_crm_private.status(uuid)','execute') as fn`,[role]);
      assert.deepEqual(r,{schema:false,direct:false,fn:false});
      await db.exec("set role "+role);
      await assert.rejects(db.query("select * from bq_crm_private.status($1)",[first]),{code:"42501"});
      await db.exec("reset role");
    }
    const {rows:[security]}=await db.query("select relrowsecurity from pg_class where oid='bq_crm_private.connection'::regclass");
    assert.equal(security.relrowsecurity,true);
    assert.equal(await flag("issue",first,hash),true);
    assert.equal(await flag("issue",first,hashB),false);
    assert.equal(await flag("stage",other,hash,a,chat),false);
    assert.equal(await flag("stage",first,hashB,a,chat),false);
    assert.equal(await flag("stage",first,hash,a,"-987"),false);
    assert.equal(await flag("stage",first,hash,a,"4503599627370496"),false);
    assert.equal(await flag("stage",first,hash,a,chat),true);
    assert.equal(await flag("stage",first,hash,b,chat),false);
    const [pending]=await call("status",[first]);
    assert.deepEqual(Object.keys(pending).sort(),["binding_id","expires_at","pending_id","state"]);
    assert.equal(pending.pending_id,a);
    assert.equal(pending.state,"awaiting-confirmation");
    assert.equal(await flag("confirm",other,a),false);
    assert.equal(await flag("confirm",first,b),false);
    assert.equal(await flag("confirm",first,a),true);
    assert.equal(await flag("confirm",first,a),false);
    assert.equal(await flag("issue",first,hashB),false);
    assert.equal(await flag("disconnect",other,a),false);
    assert.equal(await flag("disconnect",first,b),false);
    assert.equal(await flag("disconnect",first,a),true);
    const {rows:[revoked]}=await db.query("select token_hash,chat_id,verified_at,binding_id from bq_crm_private.connection where owner_id=$1",[first]);
    assert.deepEqual(revoked,{token_hash:null,chat_id:null,verified_at:null,binding_id:null});
    assert.equal(await flag("issue",first,hashB),true);
    assert.equal(await flag("stage",first,hashB,b,chat),true);
    assert.equal(await flag("confirm",first,b),true);
    assert.equal(await flag("disconnect",first,a),false);
    assert.equal((await call("status",[first]))[0].binding_id,b);
    assert.equal(await flag("issue",other,hash),true);
    assert.equal(await flag("stage",other,hash,a,chat),true);
    await db.query("update bq_crm_private.connection set expires_at=clock_timestamp()-interval '1 second' where owner_id=$1",[other]);
    assert.equal((await call("status",[other]))[0].state,"disconnected");
    assert.equal(await flag("confirm",other,a),false);
    assert.equal(await flag("purge_expired",other),true);
    assert.equal(await flag("purge_expired",other),false);
    assert.equal((await db.query("select chat_id from bq_crm_private.connection where owner_id=$1",[other])).rows[0].chat_id,null);
    assert.equal(await flag("purge_expired",first),false);
  } finally { await db.close(); }
});
