import test from "node:test";
import assert from "node:assert/strict";
import {arenaEnergyForecast,arenaTimedEnergy,arenaTimedBlockKind,workoutBlockEnergy} from "../lib/arena-energy.mjs";
import {arenaRoutines} from "../lib/arenaRoutines.mjs";
import {guidePlanGroups} from "../lib/arenaGuidePlans.mjs";
import {sanitizeArenaWorkoutDraft} from "../lib/arenaWorkoutDraft.mjs";
const home={slug:"bodyweight-01",category:"bodyweight",sets:2,reps:"8–12"};
const gym={slug:"gym-01",category:"gym",sets:3,reps:"8–12"};
const interval={slug:"bodyweight-29",category:"bodyweight",sets:3,reps:"30 Sekunden"};
test("only identified reference sessions get template forecasts",()=>{
  assert.deepEqual(arenaEnergyForecast(arenaRoutines.find(row=>row.id==="gym-upper"),28,80),{low:50,high:83,label:"mit dem Richtwert für allgemeines Krafttraining"});
  assert.deepEqual(arenaEnergyForecast(guidePlanGroups.cardio.find(row=>row.id==="cardio-bike"),28,80),{low:52,high:52,label:"bei ungefähr 50 Watt"});
  assert.equal(arenaEnergyForecast(guidePlanGroups.regeneration[0],28,80),null);
  assert.equal(arenaEnergyForecast(arenaRoutines[0],18,80),null);
  assert.equal(arenaEnergyForecast(arenaRoutines[0],28,0),null);
});
test("actual estimated exercise blocks require minutes and completed sets; subset is identified as partial",()=>{
  assert.equal(arenaTimedBlockKind(interval),null);
  assert.equal(arenaTimedBlockKind({...gym,slug:"gym-25"}),"weightedSquatHinge");
  assert.equal(arenaTimedBlockKind({...home,slug:"bodyweight-03"}),"moderateCalisthenics");
  assert.equal(arenaTimedBlockKind({...home,slug:"bodyweight-16"}),"lightCore");
  assert.equal(workoutBlockEnergy("weightedSquatHinge",28,80,180),16);
  assert.equal(workoutBlockEnergy("strength",28,80,180),10);
  assert.equal(workoutBlockEnergy("bodyweight",28,80,30),4/3);
  assert.deepEqual(arenaTimedEnergy([home,gym,interval],{[home.slug]:1,[gym.slug]:1,[interval.slug]:2},{[home.slug]:180,[interval.slug]:600},28,80),
    {kcal:8,covered:1,total:3,overlong:false});
  assert.equal(arenaTimedEnergy([home],{},{[home.slug]:180},28,80).kcal,null);
  assert.deepEqual(arenaTimedEnergy([home,gym],{[home.slug]:1,[gym.slug]:1},{[home.slug]:14400,[gym.slug]:60},28,80),
    {kcal:null,covered:2,total:2,overlong:true});
});
test("draft keeps only valid timed blocks for still-selected supported exercises",()=>{
  const parsed=sanitizeArenaWorkoutDraft({slugs:[home.slug,gym.slug,interval.slug],times:{[home.slug]:180,[gym.slug]:-1,[interval.slug]:300,"gym-02":90}},[home,gym,interval]);
  assert.deepEqual(parsed.times,{[home.slug]:180});
  assert.equal(sanitizeArenaWorkoutDraft({slugs:[gym.slug]},[gym]).times,undefined);
});
