import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { arenaRoutines,filterArenaRoutines,routineExercises,mergeArenaExercises } from "../lib/arenaRoutines.mjs";

const source=readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}});
const {starterExercises}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));

test("templates are only made from currently supported exercises and know their categories",()=>{
  assert.equal(arenaRoutines.length,17);
  assert.deepEqual(arenaRoutines.slice(0,4).map(r=>r.id),["home-start","home-easy","gym-upper","gym-lower"]);
  assert.equal(new Set(arenaRoutines.map(r=>r.id)).size,arenaRoutines.length);
  assert.equal(new Set(arenaRoutines.map(r=>[...r.slugs].sort().join(","))).size,arenaRoutines.length);
  for(const routine of arenaRoutines) {
    assert.equal(routineExercises(routine,starterExercises).length,routine.slugs.length);
    assert.ok(routine.slugs.length>=2 && routine.slugs.length<=4);
    assert.ok(routine.minutes[0]>0 && routine.minutes[0]<=routine.minutes[1]);
    assert.ok(routine.gear && routine.level);
    assert.ok(routine.slugs.every(slug=>slug.startsWith(routine.id.startsWith("gym")?"gym-":"bodyweight-")));
  }
  assert.deepEqual(routineExercises(arenaRoutines[0],[]),[]);
});
test("adding a template preserves existing order and does not duplicate selections",()=>{
  const existing=[starterExercises[0],starterExercises[2]];
  const additions=routineExercises(arenaRoutines[0],starterExercises);
  const next=mergeArenaExercises(existing,additions);
  assert.deepEqual(next.slice(0,2),existing);
  assert.equal(next.length,5);
  assert.deepEqual(mergeArenaExercises(next,additions),next);
});

test("filters combine place, goal, time and equipment without changing the catalog",()=>{
  assert.equal(filterArenaRoutines().length,17);
  assert.deepEqual(filterArenaRoutines({place:"home",goal:"cardio",equipment:"none",maxMinutes:"15"}).map(r=>r.id),["home-low-impact"]);
  assert.deepEqual(filterArenaRoutines({place:"gym",goal:"upper",equipment:"dumbbells",maxMinutes:"15"}).map(r=>r.id),["gym-arm-dumbbell"]);
  assert.deepEqual(filterArenaRoutines({place:"home",equipment:"cable"}),[]);
  assert.equal(filterArenaRoutines({place:"gym",maxMinutes:"25"}).every(r=>r.minutes[1]<=25),true);
  assert.equal(filterArenaRoutines({place:"home"}).length,8);
});
