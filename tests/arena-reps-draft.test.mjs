import test from "node:test";
import assert from "node:assert/strict";
import {appendSetLog,repSuggestion} from "../lib/arena-set-log.mjs";
import {restoreArenaWorkoutDraft,sanitizeArenaWorkoutDraft} from "../lib/arenaWorkoutDraft.mjs";
const lift={slug:"gym-01",category:"gym",sets:3,reps:"8–12"};
test("planned ranges are not silently recorded as performed reps",()=>{
  assert.equal(repSuggestion("8–12"),8);
  assert.equal(repSuggestion("30 Sekunden"),null);
  const old=appendSetLog(undefined,2,{reps:12,seconds:null});
  assert.deepEqual(old,[null,null,{reps:12,seconds:null}]);
});
test("draft keeps only valid actual reps for selected exercises",()=>{
  const snap=sanitizeArenaWorkoutDraft({slugs:["gym-01"],done:{"gym-01":2},setLogs:{
    "gym-01":[{reps:10},{reps:-1},{reps:100}],outside:[{reps:100}]
  },started:true},[lift]);
  assert.deepEqual(snap.setLogs,{"gym-01":[{reps:10,seconds:null},null]});
  assert.equal(restoreArenaWorkoutDraft(JSON.stringify({v:1,savedAt:1,...snap}),[lift],1000)?.setLogs["gym-01"][0].reps,10);
});
test("large legitimate set logs cannot invalidate the whole saved draft",()=>{
  const catalog=Array.from({length:232},(_,i)=>({...lift,slug:"gym-fixture-"+i+"-".repeat(12)}));
  const slugs=catalog.map(x=>x.slug);
  const dataset={slugs,started:true,done:Object.fromEntries(slugs.map(s=>[s,20])),
    setLogs:Object.fromEntries(slugs.map(s=>[s,Array.from({length:20},()=>({reps:100,seconds:null}))]))};
  const text=JSON.stringify({v:1,savedAt:1,...sanitizeArenaWorkoutDraft(dataset,catalog)});
  assert.ok(text.length>16_384);
  assert.equal(restoreArenaWorkoutDraft(text,catalog,1000)?.slugs.length,232);
  assert.equal(restoreArenaWorkoutDraft(text+" ".repeat(192*1024),catalog,1000),null);
});
