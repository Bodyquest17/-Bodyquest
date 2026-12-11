import test from "node:test";
import assert from "node:assert/strict";
import {arenaWorkoutExercises as starterExercises} from "./helpers/arena-workout-test-catalog.mjs";
import {makeArenaPlanSearchIndex,searchArenaPlans,isArenaStarterPlan} from "../lib/arenaPlanSearch.mjs";
import {matchesArenaMuscle} from "../lib/arenaMuscles.mjs";
import {arenaRoutines,filterArenaRoutines,routineDifficulties,routineEquipment,routineExercises,routineGoals,routinePlaces} from "../lib/arenaRoutines.mjs";

test("each strength area offers all five explicit difficulty levels",()=>{
  assert.deepEqual(routineDifficulties,{1:"Anfänger",2:"Mittel",3:"Fortgeschritten",4:"Schwer",5:"Sehr schwer"});
  assert.equal(routinePlaces.calisthenics,"Calisthenics");
  for(const [place,count] of [["home",20],["gym",20],["calisthenics",15]]){
    const choices=filterArenaRoutines({place});
    assert.ok(choices.length>=count,place);
    for(const difficulty of [1,2,3,4,5]){
      const matches=filterArenaRoutines({place,difficulty});
      assert.ok(matches.length>0,place+"/"+difficulty);
      assert.ok(matches.every(item=>item.place===place&&item.difficulty===difficulty));
    }
  }
  assert.equal(filterArenaRoutines({place:"home",difficulty:5,maxMinutes:"15"}).length,0);
  assert.deepEqual(filterArenaRoutines({place:"calisthenics",goal:"upper",equipment:"none",difficulty:4,maxMinutes:"35"}).map(x=>x.id),["calisthenics-pike-push"]);
});

test("templates are distinct and only contain independently verified assignable exercises",()=>{
  for(const key of [r=>r.id,r=>r.label,r=>[...r.slugs].sort().join(",")]){
    assert.equal(new Set(arenaRoutines.map(key)).size,arenaRoutines.length);
  }
  for(const r of arenaRoutines){
    const rows=routineExercises(r,starterExercises);
    assert.ok(r.slugs.length>=2&&r.slugs.length<=4,r.id);
    assert.deepEqual(rows.map(ex=>ex.slug),r.slugs,r.id);
    const gymCore=r.place==="gym"&&r.goal==="core";
    assert.ok(rows.every(ex=>ex.category===(r.place==="gym"?"gym":"bodyweight") ||
      (gymCore&&ex.category==="bodyweight"&&matchesArenaMuscle(ex.slug,"torso"))),r.id);
    if(gymCore) assert.ok(rows.some(ex=>ex.category==="gym"),r.id);
    assert.ok(Object.hasOwn(routineGoals,r.goal),r.id);
    assert.ok(r.equipment.length>0&&r.equipment.every(e=>Object.hasOwn(routineEquipment,e)&&e!=="all"),r.id);
    assert.ok(r.label&&r.gear&&r.description&&r.level,r.id);
    assert.ok(r.minutes.every(Number.isSafeInteger)&&r.minutes[0]>0&&r.minutes[0]<=r.minutes[1],r.id);
  }
});

test("the existing templates are preserved in order",()=>{
  assert.deepEqual(arenaRoutines.slice(0,20).map(r=>r.id),[
    "home-start","home-easy","gym-upper","gym-lower","home-express","home-upper","home-legs","home-core",
    "home-low-impact","home-legs-static","gym-full-machines","gym-full-dumbbell","gym-push-free","gym-pull-cable",
    "gym-legs-posterior","gym-core-cable","gym-arm-dumbbell","home-glute-core","home-legs-foundation","gym-upper-start",
  ]);
  assert.deepEqual(filterArenaRoutines({place:"gym",goal:"upper",equipment:"dumbbells",maxMinutes:"15"}).map(r=>r.id),["gym-arm-dumbbell"]);
  assert.deepEqual(filterArenaRoutines({place:"home",goal:"cardio",equipment:"none",maxMinutes:"15"}).map(r=>r.id),["home-low-impact"]);
});

test("Gym: Bauch search, torso filter and beginner filter resolve complete core routines",()=>{
  const gym=filterArenaRoutines({place:"gym",goal:"core",equipment:"cable"});
  const index=makeArenaPlanSearchIndex(arenaRoutines,item=>[
    item.label,item.level,item.gear,item.description,routineGoals[item.goal],
    ...routineExercises(item,starterExercises).map(exercise=>exercise.name),
  ]);
  const searchResults=searchArenaPlans(index,"Bauch").filter(item=>item.place==="gym");
  for(const query of ["Bauchtraining","Bauchmuskeltraining","Rumpftraining","Core","Core Training","Core-Workout","Bauch Workout"]){
    const found=searchArenaPlans(index,query).filter(item=>item.place==="gym"&&item.goal==="core"&&item.equipment.includes("cable"));
    assert.deepEqual(found.map(item=>item.id),gym.map(item=>item.id),query);
  }
  assert.deepEqual(searchArenaPlans(index,"Core Training Anfänger").filter(item=>item.place==="gym"&&item.goal==="core").map(item=>item.id),["gym-core-starter","gym-core-medball-start"]);
  const muscleResults=filterArenaRoutines({place:"gym"}).filter(
    item=>item.slugs.some(slug=>matchesArenaMuscle(slug,"torso")),
  );
  for(const difficulty of [1,2,3,4,5]){
    const routine=gym.find(item=>item.difficulty===difficulty);
    assert.ok(routine);
    assert.ok(searchResults.includes(routine),routine.id);
    assert.ok(muscleResults.includes(routine),routine.id);
    const exercises=routineExercises(routine,starterExercises);
    assert.ok(exercises.length>=2,routine.id);
    assert.ok(exercises.every(item=>matchesArenaMuscle(item.slug,"torso")),routine.id);
    assert.ok(exercises.some(item=>item.category==="gym"),routine.id);
  }
  assert.ok(searchResults.some(item=>item.goal==="core"&&isArenaStarterPlan(item)));
});

test("fifteen additional templates span Gym, Zuhause and Calisthenics with useful search terms",()=>{
  assert.equal(arenaRoutines.length,82);
  const added=arenaRoutines.slice(59,74);
  for(const place of ["gym","home","calisthenics"]) assert.equal(added.filter(plan=>plan.place===place).length,5);
  const index=makeArenaPlanSearchIndex(added,plan=>[plan.label,plan.description]);
  for(const [query,id] of [
    ["Chest","gym-chest-machine-basics"],["Rückentag","gym-back-simple"],
    ["Glutes","gym-legs-glutes-quad"],["Legs","home-leg-control-no-jumps"],
    ["Sixpack","home-core-narrow-room"],["Abs","calisthenics-first-planks"],
    ["Beintraining","calisthenics-legs-stairs"],
  ]) assert.ok(searchArenaPlans(index,query).some(plan=>plan.id===id),query);
});

test("six new workouts fill previously empty place, goal and level combinations",()=>{
  for (const [place,goal,difficulty,id] of [
    ["gym","lower",3,"gym-legs-hinge-control"],
    ["gym","lower",5,"gym-legs-barbell-machines-advanced"],
    ["home","upper",4,"home-upper-pike-balance"],
    ["home","upper",5,"home-upper-pike-close-advanced"],
    ["calisthenics","upper",1,"calisthenics-upper-wall-beginner"],
    ["calisthenics","lower",1,"calisthenics-lower-foundation-beginner"],
  ]) {
    const filter={place,goal,difficulty};
    assert.deepEqual(filterArenaRoutines(filter).map(plan=>plan.id),[id]);
    const oldIds=new Set(arenaRoutines.slice(0,74).map(plan=>plan.id));
    assert.equal(filterArenaRoutines(filter).some(plan=>oldIds.has(plan.id)),false);
    assert.ok(routineExercises(filterArenaRoutines(filter)[0],starterExercises).length>=2);
  }
});

test("two Gym core levels can be found with a medicine ball and no cable machine",()=>{
  const filter={place:"gym",goal:"core",equipment:"medicineball"};
  const choices=filterArenaRoutines(filter);
  assert.deepEqual(choices.map(p=>[p.id,p.difficulty]),[["gym-core-medball-start",1],["gym-core-medball-stability",3]]);
  const index=makeArenaPlanSearchIndex(choices,p=>[p.label,p.gear,p.description,routineGoals[p.goal]]);
  for(const phrase of ["Bauchtraining","Rumpftraining","Core Training","Medizinball"]) assert.deepEqual(searchArenaPlans(index,phrase),choices,phrase);
  assert.equal(filterArenaRoutines({...filter,maxMinutes:"15"})[0].id,choices[0].id);
  for(const p of choices){
    const exercises=routineExercises(p,starterExercises);
    assert.deepEqual(exercises.map(x=>x.slug),p.slugs);
    assert.ok(exercises.every(x=>matchesArenaMuscle(x.slug,"torso")));
    assert.ok(exercises.some(x=>x.category==="gym"));
    assert.ok(exercises.every(x=>!/kabel|seilzug|wurfwand/i.test(x.equipment)));
  }
});
