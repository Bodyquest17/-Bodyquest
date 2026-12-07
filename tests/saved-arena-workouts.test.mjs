import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {arenaRoutines} from "../lib/arenaRoutines.mjs";
import {savedArenaWorkoutsKey,workoutRepGoal,validateWorkoutCopy,readWorkoutCopies,resolveWorkoutCopy} from "../lib/savedArenaWorkouts.mjs";

const catalog=[
  {slug:"a", category:"bodyweight", reps:"8–12", sets:2,name:"Wandliegestütze"},
  {slug:"b", category:"bodyweight", reps:"20–30 Sekunden",sets:2,name:"Unterarmstütz"},
  {slug:"c", category:"gym", reps:"8–12",sets:3,name:"Brustpresse"},
];
const base={id:"mock-copy",name:" Vormittags ",place:"home",exercises:[{slug:"b",sets:3,reps:"25s"},{slug:"a",sets:4,reps:"6 - 8"}]};
test("custom sets/reps and order resolve without mutating built-ins",()=>{
  assert.equal(validateWorkoutCopy(base,catalog).name,"Vormittags");
  assert.deepEqual(resolveWorkoutCopy(base,catalog).map(({slug,sets,reps})=>[slug,sets,reps]),[["b",3,"25 Sekunden"],["a",4,"6–8"]]);
  assert.equal(catalog[0].sets,2);
});
test("reject malformed sets, ranges, cross-location, unknown and duplicate exercises",()=>{
  for(const edits of [
    [{slug:"a",sets:0,reps:"12"}],[{slug:"a",sets:1,reps:"20–5"}],[{slug:"a",sets:4,reps:"5 Sekunden"}],
    [{slug:"b",sets:4,reps:"181 Sekunden"}],[{slug:"b",sets:4,reps:"20"}],
    [{slug:"c",sets:2,reps:"8"}],[{slug:"z",sets:2,reps:"8"}],[base.exercises[0],base.exercises[0]],[],
  ])assert.equal(validateWorkoutCopy({...base,exercises:edits},catalog),null);
  assert.equal(workoutRepGoal("8 bis 12",false),null);
});
test("Calisthenics copies retain their label and accept only assignable bodyweight exercises",()=>{
  const plan=validateWorkoutCopy({...base,place:"calisthenics"},catalog);
  assert.equal(plan.place,"calisthenics");
  assert.equal(validateWorkoutCopy({...base,place:"calisthenics",exercises:[{slug:"c",sets:2,reps:"8"}]},catalog),null);
  assert.equal(readWorkoutCopies(JSON.stringify([plan]),catalog)[0].place,"calisthenics");
});
test("strict decoding, account-specific keys, no unbounded or duplicate data",()=>{
  assert.equal(savedArenaWorkoutsKey("../account"),null);
  assert.notEqual(savedArenaWorkoutsKey("account-aa"),savedArenaWorkoutsKey("account-bb"));
  assert.deepEqual(readWorkoutCopies("not json",catalog),[]);
  assert.deepEqual(readWorkoutCopies(" ".repeat(48001),catalog),[]);
  assert.equal(readWorkoutCopies(JSON.stringify([base,base,{},null]),catalog).length,1);
});

test("all 55 current built-in strength templates can be saved as-is",()=>{
  const source=readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
  const rows=JSON.parse(source.slice(source.indexOf("[\n")).trim().replace(/;$/,""));
  const bySlug=new Map(rows.map(item=>[item.slug,item]));
  assert.equal(arenaRoutines.length,55);
  for(const item of arenaRoutines){
    const planned=validateWorkoutCopy({id:"routine-test",name:item.label,place:item.place,exercises:item.slugs.map(slug=>bySlug.get(slug))},rows);
    assert.ok(planned,item.id);
    assert.deepEqual(planned.exercises.map(entry=>entry.slug),item.slugs,item.id);
  }
});
