// Isolated BodyQuest Arena reference; no network, credentials, or production schema.
import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

const catalog = new Map([["press","strength"],["row","strength"],["plank","timed"]]);
const bounded = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
function snapshot(input) {
  if (!Array.isArray(input) || !input.length || input.length > 250) throw Error("select exercises");
  const seen = new Set();
  return input.map(({slug,sets}) => {
    const kind = catalog.get(slug);
    if (!kind || seen.has(slug) || !Array.isArray(sets) || !sets.length || sets.length > 20) throw Error("invalid sets");
    seen.add(slug);
    return {slug, sets:sets.map(({reps,kg,seconds}) => {
      if (kind === "timed") {
        if (reps != null || kg != null || !bounded(seconds,1,14400)) throw Error("invalid timed set");
        return {seconds};
      }
      if (!bounded(reps,1,100) || seconds != null || (kg != null && (!Number.isFinite(kg) || kg<0 || kg>1000))) throw Error("invalid strength set");
      return {reps, kg:kg ?? null};
    })};
  });
}
function newServer() {
  const db = new DatabaseSync(":"+"memory:");
  db.exec("CREATE TABLE history(id INTEGER PRIMARY KEY, owner TEXT NOT NULL, attempt TEXT NOT NULL, bytes TEXT NOT NULL, UNIQUE(owner,attempt)); CREATE TABLE awards(history_id INTEGER PRIMARY KEY, credit INTEGER NOT NULL);");
  const get=db.prepare("SELECT id,attempt,bytes FROM history WHERE owner=? AND attempt=?");
  const add=db.prepare("INSERT INTO history(owner,attempt,bytes) VALUES(?,?,?)");
  const credit=db.prepare("INSERT INTO awards(history_id,credit) VALUES(?,1)");
  const list=db.prepare("SELECT id,bytes FROM history WHERE owner=? ORDER BY id");
  const need=user=>{if(typeof user!=="string"||!user)throw Error("authenticated identity required");};
  const ack=(owner,row)=>({status:"saved",owner,sessionId:row.id,attempt:row.attempt,digest:sha(row.bytes)});
  return {
    finalize(auth,request) {
      need(auth);
      const {owner,attempt,bytes}=request;
      if(auth!==owner || !/^[a-f0-9-]{36}$/.test(attempt)) throw Error("session mismatch or invalid attempt");
      if(typeof bytes!=="string"||bytes.length>200000||JSON.stringify(snapshot(JSON.parse(bytes)))!==bytes) throw Error("invalid payload");
      db.exec("BEGIN IMMEDIATE");
      try {
        let row=get.get(auth,attempt);
        if(row&&row.bytes!==bytes)throw Error("attempt already used with different payload");
        if(!row){
          const id=add.run(auth,attempt,bytes).lastInsertRowid;
          credit.run(id);
          row=get.get(auth,attempt);
        }
        db.exec("COMMIT");
        return ack(auth,row);
      } catch (e) {db.exec("ROLLBACK");throw e;}
    },
    history(auth) {need(auth);return list.all(auth).map(r=>({id:r.id,workout:JSON.parse(r.bytes)}));},
    awards:()=>db.prepare("SELECT COUNT(*) AS n FROM awards").get().n,
    close:()=>db.close(),
  };
}
// In-memory fake local store, serialized at each write to model a reload. Never sends on edit or hydration.
function openClient(storage,owner) {
  function put(value){storage.set(owner,JSON.stringify(value));}
  function get(){const raw=storage.get(owner);return raw?JSON.parse(raw):null;}
  return {
    draft: get,
    edit(workout){if(get()?.request)throw Error("save pending");put({workout});},
    manualFinalize(auth){if(auth!==owner)throw Error("identity changed");const d=get();if(!d)throw Error("missing draft");if (d.request) return d.request;
      d.request={owner,attempt:randomUUID(),bytes:JSON.stringify(snapshot(d.workout))};put(d);return d.request;},
    accept(auth,result,attempt){
      const p=get()?.request;
      if(!p||auth!==owner||attempt!==p.attempt||result?.status!=="saved"||result.owner!==owner||
        result.attempt!==p.attempt||result.digest!==sha(p.bytes)||!bounded(result.sessionId,1,Number.MAX_SAFE_INTEGER))return false;
      storage.delete(owner);return true;
    },
  };
}

const sample=()=>[{slug:"press",sets:[{reps:12,kg:32.5},{reps:9,kg:35}]},{slug:"row",sets:[{reps:10}]},{slug:"plank",sets:[{seconds:45}]}];
function withFixture(fn){return ()=>{const db=newServer();try{fn(db,new Map());}finally{db.close();}};}
test("only explicit finalize creates history and keeps exact observations",withFixture((db,s)=>{
  const a=openClient(s,"A");a.edit(sample());assert.equal(openClient(s,"A").draft().workout[0].sets[1].kg,35);
  assert.deepEqual(db.history("A"),[]);assert.equal(db.awards(),0);
  const p=a.manualFinalize("A");const ack=db.finalize("A",p);
  assert.equal(a.accept("A",ack,p.attempt),true);assert.equal(a.draft(),null);
  assert.deepEqual(db.history("A")[0].workout,[{slug:"press",sets:[{reps:12,kg:32.5},{reps:9,kg:35}]},{slug:"row",sets:[{reps:10,kg:null}]},{slug:"plank",sets:[{seconds:45}]}]);
}));
test("lost success and reload retain immutable attempt and permit one award only",withFixture((db,s)=>{
  const a=openClient(s,"A");a.edit(sample());const p=a.manualFinalize("A"); const lost=db.finalize("A",p);
  const restarted=openClient(s,"A");assert.throws(()=>restarted.edit(sample()),/pending/);
  const retry=restarted.manualFinalize("A");assert.deepEqual(retry,p);assert.deepEqual(db.finalize("A",retry),lost);
  assert.equal(db.history("A").length,1);assert.equal(db.awards(),1);
  assert.ok(restarted.accept("A",lost,p.attempt));
}));
test("same attempt with changed valid observations is rejected atomically",withFixture((db,s)=>{
  const a=openClient(s,"A");a.edit(sample());const p=a.manualFinalize("A");db.finalize("A",p);
  const edited=sample();edited[0].sets[0].reps=11;
  assert.throws(()=>db.finalize("A",{...p,bytes:JSON.stringify(snapshot(edited))}),/different payload/);
  assert.equal(db.history("A")[0].workout[0].sets[0].reps,12);assert.equal(db.awards(),1);
}));
test("user switch and anonymous views cannot save/read another owner's history",withFixture((db,s)=>{
  const a=openClient(s,"A");a.edit(sample());const p=a.manualFinalize("A");
  assert.equal(openClient(s,"B").draft(),null);assert.throws(()=>a.manualFinalize("B"),/identity changed/);
  assert.throws(()=>db.finalize("B",p),/session mismatch/);
  const ack=db.finalize("A",p);assert.deepEqual(db.history("B"),[]);
  assert.throws(()=>db.history(null),/authenticated/);assert.equal(a.accept("B",ack,p.attempt),false);assert.ok(a.draft());
}));
test("null, incomplete, stale and malformed acknowledgments never clear the draft",withFixture((db,s)=>{
  const a=openClient(s,"A");a.edit(sample());const p=a.manualFinalize("A");const ack=db.finalize("A",p);
  for(const falseAck of [null,{}, {...ack, owner:"B"}, {...ack, digest:"none"}, {...ack,sessionId:0},{...ack,attempt:randomUUID()}])assert.equal(a.accept("A",falseAck,p.attempt),false);
  assert.equal(a.accept("A",ack,randomUUID()),false);assert.ok(a.draft());
  assert.equal(a.accept("A",ack,p.attempt),true);
  a.edit(sample());const next=a.manualFinalize("A");assert.notEqual(next.attempt,p.attempt);
  assert.equal(a.accept("A",ack,p.attempt),false);assert.equal(a.draft().request.attempt,next.attempt);
}));
test("invalid or absent inputs do not invent completed reps, weight or time",withFixture((db,s)=>{
  const a=openClient(s,"A");
  for(const [slug,sets] of [["press",[]],["press",[{kg:20}]],["press",[{reps:10,kg:-1}]],["plank",[{seconds:0}]],["plank",[{seconds:30,reps:5}]]]) {
    a.edit([{slug,sets}]);assert.throws(()=>a.manualFinalize("A"),/invalid/);assert.ok(a.draft());assert.equal(a.draft().request,undefined);
  }
  assert.equal(db.awards(),0);assert.deepEqual(db.history("A"),[]);
}));
