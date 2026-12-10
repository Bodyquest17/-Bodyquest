import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { arenaGuide, findArenaGuide } from "../lib/arenaGuide.mjs";
import { isArenaFocus, isArenaFocusGuide, isArenaFocusWorkout } from "../lib/arenaFocus.mjs";
import { getArenaMuscles, matchesArenaMuscle } from "../lib/arenaMuscles.mjs";
import { getTechniqueClip } from "../lib/arenaTechniqueClips.mjs";

const source=readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
const start=source.indexOf("[",source.indexOf(" = ",source.indexOf("export const starterExercises")));
const workout=JSON.parse(source.slice(start,source.lastIndexOf("]")+1));

test("stretching cross-lists 20 intentional stretches without changing original inventory", () => {
  const view=findArenaGuide("stretching","");
  assert.equal(view.length,20);
  assert.equal(new Set(view.map(x=>x.slug)).size,20);
  assert.ok(view.every(x=>["Mobilität","Regeneration"].includes(x.category)));
  assert.equal(findArenaGuide("stretching","Fußkreisen").length,0);
  assert.ok(findArenaGuide("stretching","Oberschenkel").length>=3);
  assert.ok(findArenaGuide("stretching","").some(x=>matchesArenaMuscle(x.slug,"legs")));
  assert.ok(workout.every(x=>!isArenaFocusWorkout("stretching",x.slug)));
});

test("functional view separates 14 documented guides and 12 previously loggable exercises", () => {
  const view = findArenaGuide("functional","");
  assert.equal(view.length,14);
  assert.ok(view.some(x=>x.slug==="single-suitcase-carry"));
  assert.equal(findArenaGuide("functional","Bizepscurl").length,0);
  const picked=workout.filter(x=>isArenaFocusWorkout("functional",x.slug));
  assert.equal(picked.length,12);
  assert.equal(picked.filter(x=>x.category==="gym").length,3);
  assert.ok(picked.every(x=>!isArenaFocusGuide("functional",x.slug)));
  assert.ok(view.every(x=>!isArenaFocusWorkout("functional",x.slug)));
});

test("every cross-list has its original anatomy and animation; originals remain unique", () => {
  assert.equal(arenaGuide.length+workout.length,273);
  assert.equal(new Set([...arenaGuide,...workout].map(x=>x.slug)).size,273);
  const stretch=findArenaGuide("stretching","");
  const functional=findArenaGuide("functional","");
  for (const x of [...stretch,...functional,...workout.filter(x=>isArenaFocusWorkout("functional",x.slug))]) {
    assert.ok(getArenaMuscles(x.slug)?.primary?.length,x.slug);
    assert.equal(getTechniqueClip(x.slug)?.poses?.length,3,x.slug);
  }
  assert.ok(findArenaGuide("recovery","").includes(stretch.find(x=>x.slug==="wall-calf")));
  assert.ok(findArenaGuide("gym","").includes(functional.find(x=>x.slug==="single-suitcase-carry")));
  assert.equal(isArenaFocus("Cardio"),false);
  assert.equal(isArenaFocusGuide("toString","wall-calf"),false);
});
