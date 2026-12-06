import test from "node:test";
import assert from "node:assert/strict";
import {estimateWorkout,maxWorkoutEntries,readWorkoutActivity,workoutStorageKey} from "../lib/workout-activity.mjs";

test("net estimates use recognized compendium categories, measured minutes and supported adult profile",()=>{
  assert.equal(estimateWorkout("strength",28,80,30),100);
  assert.equal(estimateWorkout("bodyweight",28,80,30),80);
  assert.equal(estimateWorkout("bikeModerate",28,80,30),200);
  for(const [kind,age,weight,minutes] of [["strength",18,80,30],["strength",60,80,30],["strength",28,NaN,30],
    ["strength",28,80,0],["strength",28,80,241],["strength",28,80,30.5],["toString",28,80,30],["",28,80,30]])
    assert.equal(estimateWorkout(kind,age,weight,minutes),null);
});
test("day and account isolation, validated overlap and caps without inventing steps",()=>{
  const item={id:"ok",kind:"strength",minutes:30,kcal:100,overlap:0};
  assert.deepEqual(readWorkoutActivity({items:[item,item,{...item,id:"missing",overlap:undefined},{...item,id:"unknown",overlap:null},{...item,id:"neg",overlap:-1}],reflow:true}),
    {items:[item,{...item,id:"unknown",overlap:null}],reflow:true});
  assert.equal(readWorkoutActivity({items:Array.from({length:10},(_,i)=>({...item,id:"id-"+i}))}).items.length,maxWorkoutEntries);
  assert.equal(readWorkoutActivity({items:[{...item,kcal:2000},{...item,id:"other",kcal:10}]}).items.length,1);
  assert.equal(workoutStorageKey("another","2026-12-06"),"bodyquest-workout-activity:v1:another:2026-12-06");
  assert.equal(workoutStorageKey("../another","2026-12-06"),null);
});
