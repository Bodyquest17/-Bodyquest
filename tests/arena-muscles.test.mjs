import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {arenaGuide} from "../lib/arenaGuide.mjs";
import {getArenaMuscles,matchesArenaMuscle,muscleLabels} from "../lib/arenaMuscles.mjs";

test("each guide and workout item has valid explicit muscle zones without overlap", () => {
  const workoutSource = readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
  const workout = [...workoutSource.matchAll(/"slug": "([^"]+)"/g)].map(x=>x[1]);
  assert.equal(workout.length,60);
  assert.equal(arenaGuide.length,169);
  for(const slug of [...workout,...arenaGuide.map(x=>x.slug)]){
    const map=getArenaMuscles(slug);
    assert.ok(map?.primary.length,slug);
    assert.ok([...map.primary,...map.secondary].every(zone=>Object.hasOwn(muscleLabels,zone)),slug);
    assert.ok(map.secondary.every(zone=>!map.primary.includes(zone)),slug);
  }
  assert.equal(getArenaMuscles("unknown"),undefined);
  assert.equal(getArenaMuscles("constructor"),undefined);
});

test("primary and secondary muscle roles are distinct; stretches are not strength claims",()=>{
  assert.deepEqual(getArenaMuscles("bodyweight-03").primary,["chest"]);
  assert.deepEqual(getArenaMuscles("bodyweight-03").secondary,["triceps","delts"]);
  assert.equal(matchesArenaMuscle("bodyweight-03","chest"),true);
  assert.equal(matchesArenaMuscle("bodyweight-03","arms"),false);
  assert.equal(matchesArenaMuscle("gym-26","legs"),true);
  assert.equal(getArenaMuscles("wall-calf").kind,"mobility");
  assert.equal(getArenaMuscles("recovery-walk").kind,"movement");
  assert.equal(matchesArenaMuscle("unknown","all"),true);
});
