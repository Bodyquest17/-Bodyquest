import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { arenaRoutines,routineExercises,mergeArenaExercises } from "../lib/arenaRoutines.mjs";

const source=readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}});
const {starterExercises}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));

test("templates are only made from currently supported exercises and know their categories",()=>{
  assert.equal(arenaRoutines.length,4);
  for(const routine of arenaRoutines) {
    assert.equal(routineExercises(routine,starterExercises).length,routine.slugs.length);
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
