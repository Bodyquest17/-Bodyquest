import test from "node:test";
import assert from "node:assert/strict";
import {arenaWorkoutExercises} from "./helpers/arena-workout-test-catalog.mjs";
import { arenaGuide } from "../lib/arenaGuide.mjs";
import { guidePlanGroups, guidePlanMinutes } from "../lib/arenaGuidePlans.mjs";
import { arenaRoutines,filterArenaRoutines,routineExercises,mergeArenaExercises } from "../lib/arenaRoutines.mjs";

test("templates are only made from currently supported exercises and know their categories",()=>{
  assert.ok(arenaRoutines.length>=55);
  assert.deepEqual(arenaRoutines.slice(0,4).map(r=>r.id),["home-start","home-easy","gym-upper","gym-lower"]);
  assert.equal(new Set(arenaRoutines.map(r=>r.id)).size,arenaRoutines.length);
  assert.equal(new Set(arenaRoutines.map(r=>[...r.slugs].sort().join(","))).size,arenaRoutines.length);
  for(const routine of arenaRoutines) {
    assert.deepEqual(routineExercises(routine,arenaWorkoutExercises).map(exercise=>exercise.slug),routine.slugs,routine.id);
    assert.ok(routine.slugs.length>=2 && routine.slugs.length<=4);
    assert.ok(routine.minutes[0]>0 && routine.minutes[0]<=routine.minutes[1]);
    assert.ok(routine.gear && routine.level);
    const gym=routine.place==="gym";
    const gymMatCore=["bodyweight-17","bodyweight-18","bodyweight-20","bodyweight-28"];
    assert.ok(routine.slugs.every(slug=>slug.startsWith(gym?"gym-":"bodyweight-")||
      (gym&&routine.goal==="core"&&gymMatCore.includes(slug))),routine.id);
    if(gym) assert.ok(routine.slugs.some(slug=>slug.startsWith("gym-")),routine.id);
  }
  assert.deepEqual(routineExercises(arenaRoutines[0],[]),[]);
});
test("adding a template preserves existing order and does not duplicate selections",()=>{
  const existing=[arenaWorkoutExercises[0],arenaWorkoutExercises[2]];
  const additions=routineExercises(arenaRoutines[0],arenaWorkoutExercises);
  const next=mergeArenaExercises(existing,additions);
  assert.deepEqual(next.slice(0,2),existing);
  assert.equal(next.length,5);
  assert.deepEqual(mergeArenaExercises(next,additions),next);
});

test("filters combine place, goal, time and equipment without changing the catalog",()=>{
  assert.equal(filterArenaRoutines().length,arenaRoutines.length);
  assert.ok(filterArenaRoutines({place:"home",goal:"cardio",equipment:"none",maxMinutes:"15"}).some(r=>r.id==="home-low-impact"));
  assert.ok(filterArenaRoutines({place:"gym",goal:"upper",equipment:"dumbbells",maxMinutes:"15"}).some(r=>r.id==="gym-arm-dumbbell"));
  assert.deepEqual(filterArenaRoutines({place:"home",equipment:"cable"}),[]);
  assert.equal(filterArenaRoutines({place:"gym",maxMinutes:"25"}).every(r=>r.minutes[1]<=25),true);
  assert.ok(filterArenaRoutines({place:"home"}).length>=20);
});


test("there are many usable strength plans and ten guided plans in each guide section",()=>{
  assert.ok(filterArenaRoutines({place:"gym"}).length>=20);
  assert.ok(filterArenaRoutines({place:"calisthenics"}).length>=15);
  const expected={mobility:"Mobilität",cardio:"Cardio",regeneration:"Regeneration"};
  const bySlug=new Map(arenaGuide.map(e=>[e.slug,e]));
  const guide=Object.entries(guidePlanGroups);
  assert.deepEqual(guide.map(([category])=>category),Object.keys(expected));
  const all=[...arenaRoutines,...guide.flatMap(([,plans])=>plans)];
  assert.ok(all.length>=85);
  assert.equal(new Set(all.map(({id})=>id)).size,all.length);
  assert.equal(new Set(all.map(({label})=>label)).size,all.length);
  for(const [category,plans] of guide) {
    assert.equal(plans.length,10,category);
    assert.equal(new Set(plans.map(p=>p.steps.map(s=>s.slug+"/"+s.seconds).join(","))).size,10);
    for(const plan of plans) {
      assert.ok(plan.label.length<=60 && plan.gear.length>3 && plan.level);
      assert.ok(plan.steps.length>=3 && plan.steps.length<=4);
      assert.ok(plan.steps.every(s=>bySlug.get(s.slug)?.category===expected[category]));
      assert.ok(plan.steps.every(s=>Number.isSafeInteger(s.seconds)&&s.seconds>=30&&s.seconds<=420));
      assert.ok(guidePlanMinutes(plan)>=2 && guidePlanMinutes(plan)<=15);
    }
  }
});
