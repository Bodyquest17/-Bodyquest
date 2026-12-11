import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { arenaExerciseName } from "../lib/arenaExerciseName.mjs";
import { matchesArenaExercise } from "../lib/arenaSearch.mjs";
import { findArenaGuide } from "../lib/arenaGuide.mjs";
import { gymWorkoutRoster } from "../lib/arenaGymWorkoutRoster.mjs";

const source=readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
const first=[...source.matchAll(/"slug": "(gym-\d+)",\s*"name": "([^"]+)"/g)].map(([,slug,name])=>({slug,name}));
const all=[...first,...gymWorkoutRoster.map(([slug])=>({slug,name:"Deutscher Originalname"}))];
test("all 100 current Gym slugs have unique English and Russian display names without replacing the German catalog",()=>{
  assert.equal(first.length,30);
  assert.equal(all.length,100);
  assert.equal(new Set(all.map(({slug})=>slug)).size,100);
  for(const item of all){
    assert.equal(arenaExerciseName(item,"de"),item.name);
    assert.equal(arenaExerciseName(item,"es"),item.name);
    assert.notEqual(arenaExerciseName(item,"en"),item.name);
    assert.match(arenaExerciseName(item,"ru"),/\p{Script=Cyrillic}/u);
    for(const language of ["en","ru"]) assert.ok(matchesArenaExercise({...item,category:"Gym",muscle:"",equipment:""},arenaExerciseName(item,language),language),item.slug);
  }
  for(const language of ["en","ru"]) assert.equal(new Set(all.map(item=>arenaExerciseName(item,language))).size,100);
});
test("translated exercise search is locale-scoped, keeps German terms and does not change workout IDs",()=>{
  const item={slug:"gym-01",name:"Brustpresse",category:"gym",muscle:"Brust",equipment:"Fitnessstudio"};
  assert.equal(arenaExerciseName(item,"en"),"Machine chest press");
  assert.equal(arenaExerciseName(item,"ru"),"Жим от груди в тренажёре");
  assert.equal(matchesArenaExercise(item,"жим сидя","ru"),true);
  assert.equal(matchesArenaExercise(item,"жим сидя","de"),false);
  assert.equal(matchesArenaExercise(item,"Chest press","en"),true);
  assert.equal(matchesArenaExercise(item,"Brustpresse","ru"),true);
  assert.equal(matchesArenaExercise(item,"gym-01","ru"),true);
  assert.equal(matchesArenaExercise(item,"присед","ru"),false);
  assert.equal(arenaExerciseName({slug:"__proto__",name:"Fallback"},"en"),"Fallback");
});
test("the machine roster and shared guide resolve the same slug from a Russian label",()=>{
  assert.ok(findArenaGuide("gym","тяга верхнего блока нейтральным хватом","ru").some(item=>item.slug==="neutral-pull"));
  assert.equal(findArenaGuide("gym","тяга верхнего блока нейтральным хватом","de").length,0);
});
