import test from "node:test";
import assert from "node:assert/strict";
import {activityTargetKey,readActivityTarget,activityBudget,parseActivityAdjustment,dailyMacroTargetKey,readDailyMacroTarget} from "../lib/health-activity-targets.mjs";
test("opt-in steps retain the prior estimate and never change percent macros by default",()=>{
  assert.deepEqual(activityBudget(2000,11000,true,null),{budget:2200,macroBase:2000,stepEstimate:200,delta:200,source:"steps",invalidManual:false,workoutEstimate:0,overlap:0,stepApplied:true,workoutApplied:false});
  assert.equal(activityBudget(2000,11000,false,null).budget,2000);
  assert.equal(activityBudget(2000,5900,true,null).stepEstimate,0);
});
test("manual adjustment replaces, rather than adds to, the estimate",()=>{
  assert.deepEqual(activityBudget(2000,11000,true,{adjustment:-150,reflow:true}),{budget:1850,macroBase:1850,stepEstimate:200,delta:-150,source:"manual",invalidManual:false,workoutEstimate:0,overlap:0,stepApplied:false,workoutApplied:false});
  assert.equal(activityBudget(2000,11000,true,{adjustment:300,reflow:false}).macroBase,2000);
  assert.equal(activityBudget(2000,11000,true,{adjustment:0,reflow:false}).budget,2000);
  assert.equal(activityBudget(1500,11000,true,{adjustment:-800,reflow:true}).invalidManual,true);
  assert.equal(activityBudget(0,11000,true,{adjustment:200,reflow:true}).budget,0);
});
test("signed integers, strict stored values, and isolated account/day keys",()=>{
  for (const [raw,val] of [["-100",-100],["+300",300],["0",0],["2.5",null],["",null],["--2",null],["2001",null]]) assert.equal(parseActivityAdjustment(raw),val);
  assert.equal(readActivityTarget({adjustment:"100"}),null);
  const key=activityTargetKey("owner","2026-12-06");
  assert.notEqual(key,activityTargetKey("other","2026-12-06"));
  assert.notEqual(key,activityTargetKey("owner","2026-12-05"));
  assert.equal(activityTargetKey("","2026-12-06"),null);
});

test("per-day grams preserve partial overrides and reject invalid values",()=>{
  assert.deepEqual(readDailyMacroTarget({protein:140.12,carbs:"50",fat:0,weight:100}),{protein:140.1});
  assert.deepEqual(readDailyMacroTarget({protein:Infinity,carbs:-2,fat:1501}),{});
  assert.equal(dailyMacroTargetKey("owner","2026-12-06"),"bodyquest-day-macros:v1:owner:2026-12-06");
  assert.equal(dailyMacroTargetKey("owner",""),null);
});


test("workout estimate and non-overlapping steps add but manual adjustment overrides both",()=>{
  const entry={id:"test-1",kind:"strength",minutes:30,kcal:100,overlap:2000};
  const added=activityBudget(2000,11000,true,null,{items:[entry],reflow:true});
  assert.deepEqual(added,{budget:2220,macroBase:2220,stepEstimate:120,delta:220,source:"steps+workouts",invalidManual:false,workoutEstimate:100,overlap:2000,stepApplied:true,workoutApplied:true});
  assert.equal(activityBudget(2000,11000,true,null,{items:[entry]}).macroBase,2000);
  assert.equal(activityBudget(2000,11000,false,null,{items:[entry]}).budget,2100);
  assert.equal(activityBudget(2000,9500,true,null,{items:[{...entry,overlap:19000}]}).budget,2100);
  assert.equal(activityBudget(2000,11000,true,{adjustment:-50},{items:[entry]}).budget,1950);
  const unknown=activityBudget(2000,11000,true,null,{items:[entry,{...entry,id:"test-2",overlap:null}]});
  assert.equal(unknown.budget,2200);
  assert.equal(unknown.overlap,null);
  assert.equal(unknown.stepApplied,false);
  assert.equal(unknown.workoutApplied,true);
  assert.equal(activityBudget(0,11000,true,null,{items:[entry]}).budget,0);
});
