import test from "node:test";
import assert from "node:assert/strict";
import { formatRest, remainingRest, restPresets } from "../lib/restTimer.mjs";

test("rest presets are short but flexible and extend to three minutes", () => {
  assert.deepEqual(restPresets, [30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180]);
});
test("remaining time follows the clock even after a throttled interval", () => {
  assert.equal(remainingRest(31_000, 15_000), 16_000);
  assert.equal(remainingRest(31_000, 32_000), 0);
});
test("the display rounds partial seconds up and never flashes negative time", () => {
  assert.equal(formatRest(60_000), "1:00");
  assert.equal(formatRest(59_020), "1:00");
  assert.equal(formatRest(58_950), "0:59");
  assert.equal(formatRest(1), "0:01");
  assert.equal(formatRest(-1), "0:00");
});

test("paused time is preserved, an elapsed running timer restarts only on request", async () => {
  const {initialRestTimer,toggleRestTimer,restTimerLeft}=await import("../lib/restTimer.mjs");
  const now=100_000;
  const running=toggleRestTimer(initialRestTimer(30),now);
  assert.equal(restTimerLeft(running,now+9_000),21_000);
  const paused=toggleRestTimer(running,now+9_000);
  assert.deepEqual(paused,{preset:30,left:21_000,deadline:null});
  assert.equal(restTimerLeft(paused,now+50_000),21_000);
  assert.equal(restTimerLeft(running,now+50_000),0);
  assert.equal(toggleRestTimer(running,now+50_000).deadline,now+80_000);
});

test("timer snapshot is safe and scoped to a started workout draft", async () => {
  const {restoreArenaWorkoutDraft,sanitizeArenaWorkoutDraft}=await import("../lib/arenaWorkoutDraft.mjs");
  const now=1_000_000;
  const cat=[{slug:"home",category:"bodyweight",sets:3,reps:"8–12"}];
  const rest={preset:30,left:30_000,deadline:now+30_000};
  const draft={v:1,savedAt:now,started:true,slugs:["home"],rest};
  assert.deepEqual(restoreArenaWorkoutDraft(JSON.stringify(draft),cat,now+50_000).rest,rest);
  assert.equal(sanitizeArenaWorkoutDraft({...draft,started:false},cat,now).rest,undefined);
  assert.equal(sanitizeArenaWorkoutDraft({...draft,slugs:[]},cat,now).rest,undefined);
  for(const invalid of [{...rest,preset:0},{...rest,left:30_001},{...rest,deadline:now+5_000_000},{...rest,deadline:"10000"},{...rest,left:0}]){
    assert.equal(sanitizeArenaWorkoutDraft({...draft,rest:invalid},cat,now).rest,undefined);
  }
  assert.equal(restoreArenaWorkoutDraft(JSON.stringify(draft),cat,now+86_400_001),null);
});
