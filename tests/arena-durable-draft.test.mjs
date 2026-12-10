import test from "node:test";
import assert from "node:assert/strict";
import { arenaDurableDraftKey, restoreArenaDurableDraft, restoreArenaWorkoutDraft, sanitizeArenaWorkoutDraft } from "../lib/arenaWorkoutDraft.mjs";
import { restTimerLeft } from "../lib/restTimer.mjs";

const owner="fixture-a";
const other="fixture-b";
const catalog=[{slug:"home",category:"bodyweight",sets:3,reps:"8–12"},{slug:"gym",category:"gym",sets:3,reps:"8–12"}];
const now=Date.UTC(2026,11,10);
const rest={preset:45,left:45000,deadline:now+45000};
const inFlight={slugs:["home","gym"],done:{gym:1},weights:{gym:"81.5"},setLogs:{gym:[{reps:9,seconds:null,weightKg:80.5}]},guidedSlug:"gym",pending:{slug:"gym",reps:"٨"},started:true};

test("owner-keyed durable draft keeps a guided exercise, started but incomplete set, reps, weight and finished sets",()=>{
  assert.notEqual(arenaDurableDraftKey(owner),arenaDurableDraftKey(other));
  assert.equal(arenaDurableDraftKey("../bad"),null);
  const draft=sanitizeArenaWorkoutDraft(inFlight,catalog,now);
  const raw=JSON.stringify({v:2,owner,...draft});
  assert.equal(restoreArenaDurableDraft(raw,other,catalog,now),null);
  assert.equal(restoreArenaDurableDraft(JSON.stringify({...draft,v:1,owner}),owner,catalog,now),null);
  assert.deepEqual(restoreArenaDurableDraft(raw,owner,catalog,now+3*86400000),draft);
  assert.equal(draft.guidedSlug,"gym");
  assert.deepEqual(draft.pending,{slug:"gym",reps:"8"});
  assert.equal(draft.done.gym,1);
  assert.equal(draft.setLogs.gym[0].weightKg,80.5);
});

test("an expired durable countdown restores as zero; choosing again does not restart it",()=>{
  const draft=sanitizeArenaWorkoutDraft({...inFlight,pending:null,rest},catalog,now);
  const raw=JSON.stringify({v:2,owner,...draft});
  assert.equal(restTimerLeft(restoreArenaDurableDraft(raw,owner,catalog,now+9000).rest,now+9000),36000);
  assert.equal(restTimerLeft(restoreArenaDurableDraft(raw,owner,catalog,now+3*86400000).rest,now+3*86400000),0);
  assert.equal(restoreArenaDurableDraft(raw,owner,catalog,now+3*86400000).pending,undefined);
});

test("removed or invalid exercises cannot restore pending actions; old per-tab draft is still accepted within its old window",()=>{
  const draft=sanitizeArenaWorkoutDraft({...inFlight,slugs:["home"],guidedSlug:"gym",pending:{slug:"gym",reps:"8"}},catalog,now);
  assert.equal(draft.guidedSlug,undefined);
  assert.equal(draft.pending,undefined);
  assert.deepEqual(draft.weights,{});
  const old=JSON.stringify({v:1,savedAt:now,...draft});
  assert.deepEqual(restoreArenaWorkoutDraft(old,catalog,now+1000),draft);
  assert.equal(restoreArenaWorkoutDraft(old,catalog,now+3*86400000),null);
});
