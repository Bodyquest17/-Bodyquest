import {test} from "node:test";
import assert from "node:assert/strict";
import {createNewsletterFlow,createNewsletterPost,consentVersion} from "../lib/newsletterFlow.mjs";

const origin="https://bodyquest.fixture.invalid";
const goodSource="a".repeat(64);
const target={action:"subscribe",email:"  Athlete@example.test  ",consent:true};
const linkToken=url=>new URL(url).hash.split("=")[1];
function fixture({enabled=true,unsubscribeEnabled=enabled,sender,store:override}={}){
  const messages=[], entries=new Map();
  let time=0;
  const store=override??{
    async reservePending(entry){
      const previous=entries.get(entry.email);
      if(previous?.confirmedAt!==undefined||previous?.expiresAt>entry.requestedAt)return false;
      entries.set(entry.email,entry);
      return true;
    },
    async claimConfirmation({digest,confirmedAt}){
      for(const entry of entries.values()){
        if(entry.confirmationDigest!==digest||entry.confirmedAt!==undefined||entry.expiresAt<=confirmedAt)continue;
        entry.confirmedAt=confirmedAt;delete entry.confirmationDigest;
        return true;
      }
      return false;
    },
    async removeByDigest({digest}){
      for(const [key,entry] of entries) if(entry.withdrawalDigest===digest)entries.delete(key);
    },
  };
  const flow=createNewsletterFlow({enabled,unsubscribeEnabled,origin,store,now:()=>time,sendConfirmation:sender??(async contents=>messages.push(contents))});
  return {flow,entries,messages,advance:ms=>{time+=ms;}};
}

test("off or missing integration is fail-closed and does not persist or send",async()=>{
  const {flow,messages,entries}=fixture({enabled:false});
  assert.equal(flow.enabled,false);
  assert.deepEqual(await flow.run(target,{source:goodSource}),{status:503,result:"UNAVAILABLE"});
  assert.equal(messages.length,0); assert.equal(entries.size,0);
  assert.equal(createNewsletterFlow({enabled:true,origin}).enabled,false);
});

test("separate consent, confirmation and unsubscribe; no activation when requesting",async()=>{
  const {flow,messages,entries}=fixture();
  assert.equal((await flow.run({...target,consent:false},{source:goodSource})).status,400);
  assert.equal((await flow.run(target)).status,503);
  assert.equal((await flow.run({...target,email:"a@example.com\nb@example.com"},{source:goodSource})).status,400);
  assert.equal((await flow.run(target,{source:goodSource})).status,202);
  assert.equal((await flow.run(target,{source:goodSource})).status,202);
  assert.equal(messages.length,1);
  const entry=entries.get("athlete@example.test");
  assert.equal(entry.confirmedAt,undefined);
  assert.equal(entry.consentVersion,consentVersion);
  const {confirmUrl,unsubscribeUrl}=messages[0];
  const confirm=linkToken(confirmUrl), unsubscribe=linkToken(unsubscribeUrl);
  assert.match(confirmUrl,/\/newsletter#confirm=/);
  assert.notEqual(entry.confirmationDigest,confirm);
  assert.notEqual(entry.withdrawalDigest,unsubscribe);
  assert.notEqual(confirm,unsubscribe);
  assert.equal(new URL(confirmUrl).search,"");
  assert.equal((await flow.run({action:"confirm",token:confirm})).result,"CONFIRMED");
  assert.equal((await flow.run({action:"confirm",token:confirm})).result,"EXPIRED_OR_INVALID");
  assert.equal((await flow.run({action:"subscribe",email:"athlete@example.test",consent:true},{source:goodSource})).status,202);
  assert.equal(messages.length,1);
  assert.equal((await flow.run({action:"unsubscribe",token:unsubscribe})).status,200);
  assert.equal(entries.size,0);
  assert.equal((await flow.run({action:"unsubscribe",token:unsubscribe})).status,200);
});

test("confirmation expires, and provider error does not disclose delivery or existence",async()=>{
  const {flow,messages,advance}=fixture();
  await flow.run(target,{source:goodSource});
  advance(86400000);
  assert.equal((await flow.run({action:"confirm",token:linkToken(messages[0].confirmUrl)})).status,400);
  const simulated=fixture({sender:async()=>{throw Error("fixture secret");}});
  assert.deepEqual(await simulated.flow.run(target,{source:goodSource}),{status:202,result:"PENDING_IF_ELIGIBLE"});
});

test("HTTP disallows cross-origin and oversized bodies; off never reads the request",async()=>{
  const disabled=createNewsletterPost({flow:fixture({enabled:false}).flow,origin,getSource:()=>goodSource});
  assert.equal((await disabled(null)).status,503);
  const {flow,messages}=fixture();
  const post=createNewsletterPost({flow,origin,getSource:()=>goodSource});
  const make=(body,o=origin)=>new Request(origin+"/api/newsletter",{method:"POST",headers:{origin:o,"Content-Type":"application/json"},body});
  assert.equal((await post(make(JSON.stringify(target),"https://elsewhere.invalid"))).status,400);
  assert.equal((await post(make("x".repeat(1500)))).status,413);
  assert.equal((await post(make(JSON.stringify(target)))).status,202);
  assert.equal(messages.length,1);
});


test("withdrawal remains operable without enrollment, sender, or proxy source adapter",async()=>{
  const existing=fixture();
  await existing.flow.run(target,{source:goodSource});
  const address="athlete@example.test";
  const token=linkToken(existing.messages[0].unsubscribeUrl);
  const digest=existing.entries.get(address).withdrawalDigest;
  const removed=[];
  const flow=createNewsletterFlow({unsubscribeEnabled:true,origin,store:{
    async removeByDigest(input){
      removed.push(input.digest);
      if(input.digest===digest)existing.entries.delete(address);
    },
  }});
  assert.equal(flow.enabled,false);
  assert.equal(flow.unsubscribeEnabled,true);
  const post=createNewsletterPost({flow,origin});
  const make=(body,o=origin)=>new Request(origin+"/api/newsletter",{method:"POST",headers:{origin:o,"Content-Type":"application/json"},body:JSON.stringify(body)});
  assert.equal((await post(make(target))).status,503);
  assert.equal((await post(make({action:"confirm",token}))).status,503);
  assert.equal((await post(make({action:"unsubscribe",token},"https://other.invalid"))).status,400);
  assert.equal((await post(make({action:"unsubscribe",token:"bad"}))).status,400);
  assert.deepEqual(removed,[]);
  for(let i=0;i<2;i++){
    const response=await post(make({action:"unsubscribe",token}));
    assert.equal(response.status,200);
    assert.equal(response.headers.get("cache-control"),"no-store");
    assert.deepEqual(await response.json(),{result:"UNSUBSCRIBED_IF_FOUND"});
  }
  assert.deepEqual(removed,[digest,digest]);
  assert.equal(existing.entries.has(address),false);
  assert.equal(createNewsletterFlow({unsubscribeEnabled:true,origin}).unsubscribeEnabled,false);
  assert.equal(fixture({enabled:true,unsubscribeEnabled:false}).flow.enabled,false);
});
