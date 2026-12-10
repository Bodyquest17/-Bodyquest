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

test("only a manually active matching set completes and rest starts at the configured deadline",async()=>{
  const {finishArenaSet}=await import("../lib/arena-set-log.mjs");
  const actual={reps:8,seconds:null,weightKg:80.5};
  assert.equal(finishArenaSet(null,"gym-01",0,[],actual,45,100),null);
  assert.equal(finishArenaSet("gym-02","gym-01",0,[],actual,45,100),null);
  assert.equal(finishArenaSet("gym-01","gym-01",20,[],actual,45,100),null);
  assert.deepEqual(finishArenaSet("gym-01","gym-01",0,[],actual,45,100),{
    count:1,log:[actual],rest:{preset:45,left:45000,deadline:45100},
  });
});

test("per-set weights parse safely and an edit replaces only the selected entry",async()=>{
  const {parseSetWeight,replaceSetLog}=await import("../lib/arena-set-log.mjs");
  assert.equal(parseSetWeight("٨٠٫٥"),80.5);
  assert.equal(parseSetWeight("80,50"),80.5);
  assert.equal(parseSetWeight("0"),0);
  for(const raw of ["", "1000.1", "12e1", "-1","7.123"])assert.equal(parseSetWeight(raw),null);
  const logs=[{reps:8,seconds:null,weightKg:80.5},{reps:10,seconds:null,weightKg:79}];
  const updated=replaceSetLog(logs,2,0,{reps:9,seconds:null,weightKg:81.5});
  assert.deepEqual(updated,[{reps:9,seconds:null,weightKg:81.5},logs[1]]);
  assert.equal(logs[0].reps,8);
});

test("only gym draft entries retain validated per-set weights",()=>{
  const fixture=[{slug:"gym-01",category:"gym"},{slug:"home-01",category:"bodyweight"}];
  const setLogs={"gym-01":[{reps:8,seconds:null,weightKg:80.5}],"home-01":[{reps:12,seconds:null,weightKg:2}]};
  const clean=sanitizeArenaWorkoutDraft({slugs:["gym-01","home-01"],done:{"gym-01":1,"home-01":1},setLogs,started:true},fixture);
  assert.deepEqual(clean.setLogs,{"gym-01":setLogs["gym-01"],"home-01":[{reps:12,seconds:null}]});
});
