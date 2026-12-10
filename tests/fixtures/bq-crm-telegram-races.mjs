import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import test from "node:test";

const pgBin=process.env.BQ_TEST_PG_BIN;
const clientPath=process.env.BQ_TEST_PG_CLIENT;
if(!pgBin||!clientPath) throw new Error("Specify local PostgreSQL bin and pg CommonJS entry paths");
const {Client}= (await import(pathToFileURL(clientPath))).default;
const sql=await readFile(new URL("../../supabase/staging/bq-crm-telegram-connection.sql",import.meta.url),"utf8");
const h="a".repeat(64), hb="b".repeat(64);
const owner="00000000-0000-4000-8000-000000000001";
const p1="00000000-0000-4000-8000-000000000002", p2="00000000-0000-4000-8000-000000000003";
const pgEnv={...process.env,LD_LIBRARY_PATH:join(pgBin,"..","lib")};
for(const key of Object.keys(pgEnv)) if(key.startsWith("PG")) delete pgEnv[key];

test("local native Postgres serializes conflicting connections across real sessions",{timeout:30000},async()=>{
  const directory=await mkdtemp(join(tmpdir(),"bq-crm-test-"));
  const listener=createServer();
  const port=await new Promise((resolve,reject)=>{
    listener.once("error",reject);
    listener.listen(0,"127.0.0.1",()=>{const chosen=listener.address().port;listener.close(()=>resolve(chosen));});
  });
  const a=new Client({host:"127.0.0.1",port,user:"bq_fixture",database:"postgres",connectionTimeoutMillis:1000});
  const b=new Client({host:"127.0.0.1",port,user:"bq_fixture",database:"postgres",connectionTimeoutMillis:1000});
  let child;
  try {
    execFileSync(join(pgBin,"initdb"),["-D",directory,"-U","bq_fixture","-A","trust","--no-locale","--no-sync"],{env:pgEnv,stdio:"ignore"});
    child=spawn(join(pgBin,"postgres"),["-D",directory,"-h","127.0.0.1","-p",String(port),"-c","unix_socket_directories="],{env:pgEnv,stdio:["ignore","ignore","pipe"]});
    await new Promise((resolve,reject)=>{
      child.once("error",reject);
      child.once("exit",code=>reject(new Error("Local PostgreSQL exited: "+code)));
      child.stderr.on("data",chunk=>{if(chunk.includes("ready to accept connections"))resolve();});
    });
    await a.connect(); await b.connect();
    await a.query("create role anon; create role authenticated; create role service_role bypassrls;");
    await a.query(sql);
    const flag=async(c,fn,...params)=>{
      const ph=params.map((_,i)=>"$"+(i+1)).join(",");
      return (await c.query("select bq_crm_private."+fn+"("+ph+") as ok",params)).rows[0].ok;
    };
    const clash=async(win,lose)=>{
      await a.query("begin"); await b.query("begin");
      try {
        assert.equal(await win(),true);
        let done=false;
        const second=lose().then(result=>{done=true;return result;});
        await setTimeout(100);
        assert.equal(done,false,"the second session should be waiting on the same row");
        await a.query("commit");
        assert.equal(await second,false);
        await b.query("commit");
      } catch(error) {
        await Promise.allSettled([a.query("rollback"),b.query("rollback")]);
        throw error;
      }
    };
    await clash(()=>flag(a,"issue",owner,h),()=>flag(b,"issue",owner,hb));
    await clash(()=>flag(a,"stage",owner,h,p1,"987"),()=>flag(b,"stage",owner,h,p2,"654"));
    await clash(()=>flag(a,"confirm",owner,p1),()=>flag(b,"confirm",owner,p1));
    await clash(()=>flag(a,"disconnect",owner,p1),()=>flag(b,"disconnect",owner,p1));
    assert.deepEqual((await b.query("select phase,chat_id,token_hash from bq_crm_private.connection where owner_id=$1",[owner])).rows,
      [{phase:"disconnected",chat_id:null,token_hash:null}]);
  } finally {
    await Promise.allSettled([a.end(),b.end()]);
    if(child&&child.exitCode===null) await new Promise(resolve=>{child.once("exit",resolve);child.kill("SIGTERM");});
    await rm(directory,{force:true,recursive:true});
  }
});
