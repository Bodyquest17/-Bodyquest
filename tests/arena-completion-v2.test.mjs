import test from "node:test";
import assert from "node:assert/strict";
import {buildArenaSetDetails,canClearArenaCompletion,findArenaCompletionAttempt,normalizeArenaSetDetails,ownArenaHistoryDetails,prepareArenaCompletionDraft} from "../lib/arena-completion-v2.mjs";

const owner="11111111-0000-0000-0000-000000000001";
const other="11111111-0000-0000-0000-000000000002";
const workoutId="22a1b222-1200-4fc1-8c11-000000000001";
const sessionId="4c100000-1000-4901-9000-000000000001";
const draft={started:true,workoutId,slugs:["home","gym","idle"],done:{home:2,gym:1,idle:0},
  setLogs:{home:[{reps:9,seconds:null},null],gym:[{reps:8,weightKg:80.5,seconds:12}]},
  pending:{reps:"99"},weights:{gym:"99"},targets:{home:{sets:3,reps:"10"}}};
const live=JSON.stringify({...draft,v:2,owner});
const expected=[{slug:"home",sets:[{reps:9},{}]},{slug:"gym",sets:[{reps:8,weight_kg:80.5,seconds:12}]}];
const receipt={saved:true,owner_id:owner,attempt_id:workoutId,id:sessionId,session_id:sessionId,
   detail_version:2,exercise_count:2,set_count:3,xp_awarded:0,completed_at:"2026-12-10T08:01:00Z"};

test("draft captures only actual finished observations; unknown set remains empty",()=>{
  assert.deepEqual(buildArenaSetDetails(draft),expected);
  assert.equal(buildArenaSetDetails({...draft,done:{}}),null);
  assert.equal(buildArenaSetDetails({...draft,done:{home:21}}),null);
  assert.equal(normalizeArenaSetDetails([{slug:"home",sets:[{reps:999}]}]),null);
  assert.equal(normalizeArenaSetDetails([{slug:"home",sets:[{weight_kg:14.001}]}]),null);
  assert.equal(normalizeArenaSetDetails([{slug:"home",sets:[{reps:0}]}]),null);
  assert.equal(normalizeArenaSetDetails([{slug:"home",sets:[{}]},{slug:"home",sets:[{}]}]),null);
  assert.deepEqual(normalizeArenaSetDetails([{slug:"home",sets:[{weight_kg:0}]}]),[{slug:"home",sets:[{weight_kg:0}]}]);
});

test("prior v1 drafts and other owners cannot be converted into a new v2 attempt",()=>{
  assert.equal(prepareArenaCompletionDraft(JSON.stringify({...draft,v:2,owner,workoutId:null}),owner,workoutId,draft),null);
  assert.equal(prepareArenaCompletionDraft(live,other,workoutId,draft),null);
  assert.equal(prepareArenaCompletionDraft(null,owner,workoutId,draft),null);
  assert.equal(prepareArenaCompletionDraft(live,owner,sessionId,draft),null);
});

test("local frozen attempt is reused across reload/changed in-memory request, with no switch of format",()=>{
  const ready=prepareArenaCompletionDraft(live,owner,workoutId,draft);
  assert.deepEqual(ready.attempt,{format:2,owner,workoutId,key:workoutId,exercises:expected});
  assert.deepEqual(prepareArenaCompletionDraft(ready.storage,owner,workoutId,{...draft,done:{home:10}}),ready);
  assert.deepEqual(findArenaCompletionAttempt(ready.storage,owner),ready.attempt);
  assert.equal(findArenaCompletionAttempt(ready.storage,other),null);
  const tampered=JSON.parse(ready.storage);tampered.completionAttempt.exercises[0].sets[0].reps=77;
  assert.equal(findArenaCompletionAttempt(JSON.stringify(tampered),owner),null);
});

test("only owner-matched and count-matched v2 receipt clears matching stored attempt",()=>{
  const a=prepareArenaCompletionDraft(live,owner,workoutId,draft);
  assert.equal(canClearArenaCompletion(receipt,a.attempt,owner,a.storage),true);
  assert.equal(canClearArenaCompletion(receipt,a.attempt,other,a.storage),false);
  assert.equal(canClearArenaCompletion(receipt,a.attempt,owner,live),false);
  for(const wrong of [{saved:false},{detail_version:1},{owner_id:other},{attempt_id:sessionId},
     {id:workoutId},{session_id:"not-an-id"},{set_count:4},{exercise_count:1},{completed_at:"invalid"},{xp_awarded:1}]){
    assert.equal(canClearArenaCompletion({...receipt,...wrong},a.attempt,owner,a.storage),false);
  }
  assert.equal(canClearArenaCompletion(null,a.attempt,owner,a.storage),false);
});

test("history recognizes only selected owner's valid actual details and preserves old summary as null",()=>{
  assert.deepEqual(ownArenaHistoryDetails({user_id:owner,set_details:expected,exercise_count:2},owner),expected);
  assert.equal(ownArenaHistoryDetails({user_id:other,set_details:expected,exercise_count:2},owner),null);
  assert.equal(ownArenaHistoryDetails({user_id:owner,set_details:null,exercise_count:2},owner),null);
  assert.equal(ownArenaHistoryDetails({user_id:owner,set_details:expected,exercise_count:3},owner),null);
});
