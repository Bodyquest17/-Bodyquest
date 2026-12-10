import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { arenaGuide, findArenaGuide } from "../lib/arenaGuide.mjs";
import { arenaNewGymGuides,gymWorkoutRoster } from "../lib/arenaGymWorkoutRoster.mjs";
import { getArenaMuscles, matchesArenaMuscle } from "../lib/arenaMuscles.mjs";
import { matchesArenaExercise } from "../lib/arenaSearch.mjs";
import { repSuggestion } from "../lib/arena-set-log.mjs";
import { getTechniqueClip } from "../lib/arenaTechniqueClips.mjs";
import { validateWorkoutCopy } from "../lib/savedArenaWorkouts.mjs";

const compile=source=>ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const asModule=source=>"data:text/javascript;base64,"+Buffer.from(compile(source)).toString("base64");
const read=file=>readFileSync(new URL("../lib/"+file,import.meta.url),"utf8");
const {arenaWorkoutExercises}=await import(asModule(read("arenaWorkoutExercises.ts")
  .replace('"./arenaExercises"',JSON.stringify(asModule(read("arenaExercises.ts"))))
  .replace(/"\.\/(arenaGuide|arenaGymWorkoutRoster)\.mjs"/g,(_,name)=>JSON.stringify(new URL("../lib/"+name+".mjs",import.meta.url).href))));
const gym=arenaWorkoutExercises.filter(item=>item.category==="gym");
const oldIds=new Set(gym.filter(item=>/^gym-\d\d$/.test(item.slug)).map(item=>item.slug));
const newIds=new Set(arenaNewGymGuides.map(item=>item.slug));
const normalized=name=>name.normalize("NFKC").toLowerCase().trim().replace(/\s+/g," ");

test("Arena has exactly 100 unique gym workout choices, without changing the guide inventory",()=>{
  assert.equal(gym.length,100);
  assert.equal(oldIds.size,30);
  assert.equal(gymWorkoutRoster.length,70);
  assert.equal(new Set(arenaWorkoutExercises.map(x=>x.slug)).size,arenaWorkoutExercises.length);
  assert.equal(new Set(gym.map(x=>normalized(x.name))).size,100);
  assert.equal(arenaWorkoutExercises.filter(x=>x.category==="bodyweight").length,30);
  assert.equal(findArenaGuide("gym","").length,31);
});
test("all added workout choices have exercise-specific technique, muscle filtering and loggable repetitions",()=>{
  let drawings=0;
  for(const item of gym.filter(x=>!oldIds.has(x.slug))){
    assert.ok(item.instructions.length>70 && item.safety.length>28,item.slug);
    assert.ok(item.equipment.length>5,item.slug);
    assert.ok(item.sets>=2 && repSuggestion(item.reps)!==null,item.slug);
    assert.ok(getArenaMuscles(item.slug)?.primary.length,item.slug);
    if(!newIds.has(item.slug)){
      assert.ok(arenaGuide.some(x=>x.slug===item.slug && x.name===item.name),item.slug);
      if(getTechniqueClip(item.slug))drawings++;
    } else assert.equal(getTechniqueClip(item.slug),null,item.slug);
  }
  assert.equal(drawings,29);
  assert.ok(gym.some(x=>x.slug==="gym-stability-ball-crunch" && matchesArenaMuscle(x.slug,"torso")));
  for(const [query,id] of [["Klimmzug an der Assistenzmaschine","gym-assisted-pull-up"],["Trap Bar","gym-trap-bar-deadlift"],["Kabelzug","cable-low-high-chop"],["Kurzhantel","floor-press"]]){
    assert.ok(gym.some(item=>item.slug===id&&matchesArenaExercise(item,query)),id);
  }
});
test("Medizinball and English equipment aliases find the same nine actions",()=>{
  const medicine=gym.filter(item=>item.slug.startsWith("gym-medball-"));
  assert.equal(medicine.length,9);
  for(const term of ["Medizinball","Medizin Ball","medicine ball","med ball","medball"]){
    assert.deepEqual(gym.filter(item=>matchesArenaExercise(item,term)).map(item=>item.slug),medicine.map(item=>item.slug),term);
  }
  assert.equal(medicine.filter(item=>matchesArenaMuscle(item.slug,"torso")).length,7);
  for(const item of medicine){
    assert.ok(item.equipment.includes("Medizinball"),item.slug);
    assert.ok(repSuggestion(item.reps)!==null,item.slug);
  }
  for(const id of ["gym-medball-rotational-wall-throw","gym-medball-kneeling-chest-pass","gym-medball-overhead-slam"]){
    const item=medicine.find(entry=>entry.slug===id);
    assert.match(item.safety,/Wurfzone|Freie Fläche/);
    assert.match(item.safety,/nicht (auffangen|fangen)|nicht aus dem Rückprall fangen/);
  }
});
test("a workout copy accepts a medicine ball action, machine exercise and promoted guide",()=>{
  const plan=validateWorkoutCopy({
    id:"gym-expansion",name:"Gemischtes Training",place:"gym",exercises:[
      {slug:"gym-assisted-pull-up",sets:3,reps:"6–10"},
      {slug:"floor-press",sets:3,reps:"8–12"},
      {slug:"gym-medball-overhead-slam",sets:2,reps:"6–10"},
    ],
  },arenaWorkoutExercises);
  assert.deepEqual(plan?.exercises.map(x=>x.slug),["gym-assisted-pull-up","floor-press","gym-medball-overhead-slam"]);
});
