import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {createNewsletterFlow} from "../lib/newsletterFlow.mjs";
import {createNewsletterStore,createNewsletterConfirmationSender} from "../lib/newsletterStore.mjs";
const {PGlite}=await import(process.env.PGLITE_TEST_MODULE??"@electric-sql/pglite");
const db=new PGlite();
const sql=await readFile(new URL("../docs/schema/bodyquest-newsletter-private.sql",import.meta.url),"utf8");
const versions={
  bq_reserve_newsletter_confirmation:"$1,$2,$3,$4,$5",
  bq_confirm_newsletter:"$1",bq_withdraw_newsletter:"$1",
};
const d=n=>String(n).padStart(64,"0");
const rpc=async(name,args)=>{
  const {rows}=await db.query("select public."+name+"("+versions[name]+") as result",Object.values(args));
  return {data:rows[0].result};
};
const store=createNewsletterStore({rpc});
const args=(n,source=d(1))=>({
  email:"test"+n+"@fixture.test",source,consentVersion:"bodyquest-newsletter-v1",
  confirmationDigest:d(n+1000),withdrawalDigest:d(n+2000),
});
const root=()=>db.exec("reset role");
const service=()=>db.exec("reset role;set role service_role");
const extract=(text,key)=>new RegExp(key+"=([a-zA-Z0-9_-]{43})").exec(text)[1];
try{
  await db.exec("create role anon; create role authenticated; create role service_role;");
  await db.exec(sql);

  for(const role of ["anon","authenticated"]){
    await db.exec("reset role; set role "+role);
    await assert.rejects(()=>db.exec("select * from bq_newsletter_private.subscriptions"),/permission denied/);
    await assert.rejects(()=>store.reservePending(args(1)),/permission denied/);
    await assert.rejects(()=>store.claimConfirmation({digest:d(1001)}),/permission denied/);
    await assert.rejects(()=>store.removeByDigest({digest:d(2001)}),/permission denied/);
  }
  await service();
  await assert.rejects(()=>db.exec("select email from bq_newsletter_private.subscriptions"),/permission denied/);
  await assert.rejects(()=>db.exec("select * from bq_newsletter_private.request_budget"),/permission denied/);
  assert.equal(await store.reservePending(args(1)),true);
  assert.equal(await store.reservePending(args(1,d(2))),false);
  assert.equal(await store.reservePending(args(2)),true);
  assert.equal(await store.reservePending(args(3)),true);
  assert.equal(await store.reservePending(args(4)),false,"three confirmations per source per UTC day");
  assert.equal(await store.reservePending(args(4,d(2))),true);
  assert.equal(await store.claimConfirmation({digest:d(1001)}),true);
  assert.equal(await store.claimConfirmation({digest:d(1001)}),false);
  assert.equal(await store.reservePending(args(1,d(2))),false);
  await store.removeByDigest({digest:d(2001)});
  await store.removeByDigest({digest:d(2001)});
  assert.equal(await store.claimConfirmation({digest:d(1001)}),false);

  await root();
  assert.equal((await db.query("select count(*)::int as n from bq_newsletter_private.subscriptions where email=$1",[args(1).email])).rows[0].n,0);
  await db.query("update bq_newsletter_private.subscriptions set requested_at=now()-interval '25 hours',expires_at=now()-interval '1 hour' where email=$1",[args(2).email]);
  await service();
  assert.equal(await store.claimConfirmation({digest:d(1002)}),false);
  await db.exec("select public.bq_purge_expired_newsletter()");
  assert.equal(await store.reservePending(args(2,d(3))),true);
  assert.equal(await store.reservePending({...args(14),source:"192.0.2.1"}),false);
  await root();
  await db.exec("update bq_newsletter_private.request_budget set total=100 where scope='global'");
  await service();
  assert.equal(await store.reservePending(args(8,d(4))),false,"global quota must also fail closed");
  await root();
  await db.exec("update bq_newsletter_private.request_budget set total=4 where scope='global'");

  const sent=[];
  const transport=async message=>{sent.push(message);};
  assert.equal(createNewsletterConfirmationSender({env:{},transport}),undefined);
  assert.equal(createNewsletterConfirmationSender({env:{BODYQUEST_NEWSLETTER_DELIVERY:"1"}}),undefined);
  const sender=createNewsletterConfirmationSender({env:{BODYQUEST_NEWSLETTER_DELIVERY:"1"},transport});
  const flow=createNewsletterFlow({enabled:true,unsubscribeEnabled:true,origin:"https://bodyquest.fixture.invalid",store,sendConfirmation:sender});
  await service();
  assert.equal((await flow.run({action:"subscribe",consent:true,email:"fixture@example.test"},{source:d(5)})).status,202);
  assert.equal(sent.length,1);
  assert.equal(sent[0].to,"fixture@example.test");
  const confirm=extract(sent[0].text,"confirm"), withdraw=extract(sent[0].text,"unsubscribe");
  assert.equal((await flow.run({action:"confirm",token:confirm})).result,"CONFIRMED");
  assert.equal((await flow.run({action:"confirm",token:confirm})).result,"EXPIRED_OR_INVALID");
  const paused=createNewsletterFlow({unsubscribeEnabled:true,origin:"https://bodyquest.fixture.invalid",store});
  assert.equal(paused.enabled,false);
  assert.equal(paused.unsubscribeEnabled,true);
  assert.equal((await paused.run({action:"unsubscribe",token:withdraw})).result,"UNSUBSCRIBED_IF_FOUND");
  assert.equal((await paused.run({action:"unsubscribe",token:withdraw})).result,"UNSUBSCRIBED_IF_FOUND");
  await root();
  assert.equal((await db.query("select count(*)::int as n from bq_newsletter_private.subscriptions where email='fixture@example.test'")).rows[0].n,0);
  console.log("Isolated newsletter store: service-only, private digests, source/global quotas, expiry, explicit double opt-in, idempotent withdrawal and fake delivery verified.");
}finally{await db.close();}
