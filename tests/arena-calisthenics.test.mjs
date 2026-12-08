import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { arenaCalisthenicsSlugs,isArenaCalisthenicsExercise } from "../lib/arenaCalisthenics.mjs";
import { arenaGuide } from "../lib/arenaGuide.mjs";
import { getArenaMuscles,muscleLabels } from "../lib/arenaMuscles.mjs";
import { getTechniqueClip } from "../lib/arenaTechniqueClips.mjs";

const source=readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}});
const {starterExercises}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));

test("Calisthenics selects at least 20 unique existing entries with technique and complete muscle data",()=>{
  assert.ok(Object.isFrozen(arenaCalisthenicsSlugs));
  assert.ok(arenaCalisthenicsSlugs.length>=20);
  assert.equal(new Set(arenaCalisthenicsSlugs).size,arenaCalisthenicsSlugs.length);
  const known=new Map([...arenaGuide,...starterExercises].map(item=>[item.slug,item]));
  for(const slug of arenaCalisthenicsSlugs){
    const exercise=known.get(slug);
    assert.ok(exercise,slug+" is not an existing exercise");
    assert.ok(["Zuhause","bodyweight"].includes(exercise.category)||slug==="standing-band-pull-apart",slug+" is not bodyweight work or the vetted band accessory");
    assert.ok(exercise.instructions.trim()&&(exercise.cue??exercise.safety).trim(),slug+" has no execution/safety cue");
    assert.ok(getArenaMuscles(slug)?.primary.length,slug+" has no primary muscle targets");
    assert.equal(getTechniqueClip(slug)?.poses.length,3,slug+" has no verified three-phase technique clip");
    assert.equal(isArenaCalisthenicsExercise(slug),true);
  }
});

test("curation represents progressions, posterior accessories, legs and core without unrelated gym or cardio",()=>{
  for(const slug of ["bodyweight-01","knee-push-up","bodyweight-03","bodyweight-05","seated-band-row","bodyweight-08","bodyweight-13","bodyweight-28"]){
    assert.equal(isArenaCalisthenicsExercise(slug),true,slug);
  }
  for(const slug of [null,undefined,24,{}, "constructor","__proto__","bodyweight-999","gym-01","neutral-pull","easy-walk","biceps-water","bodyweight-30","pull-up"]){
    assert.equal(isArenaCalisthenicsExercise(slug),false,String(slug));
  }
});


test("the five new fixed-bar exercises have grounded equipment, clear phases and guides without adding starter IDs",()=>{
  const ids=[
    "calisthenics-foot-supported-hang","calisthenics-scapular-pull","calisthenics-low-bar-row",
    "calisthenics-pull-up","calisthenics-foot-supported-parallel-hold",
  ];
  for (const slug of ids){
    assert.ok(isArenaCalisthenicsExercise(slug));
    assert.ok(!starterExercises.some(exercise=>exercise.slug===slug),slug);
    const guide=arenaGuide.find(exercise=>exercise.slug===slug);
    assert.match(guide.equipment,/Fest montierte?/,slug);
    const clip=getTechniqueClip(slug);
    assert.equal(new Set(clip.labels).size,3,slug);
    assert.equal(new Set(clip.poses.map(pose=>JSON.stringify(pose))).size,3,slug);
    assert.ok(clip.equipmentPaths.length,slug);
    for(const poses of [clip.poses,...(clip.farPoses?[clip.farPoses]:[])]){
      for(const pose of poses){
        assert.equal(pose.length,8,slug);
        assert.ok(pose.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=20&&x<=240&&y>=14&&y<=198),slug);
        assert.deepEqual(pose[4],poses[0][4],slug+" grip slides off the fixed equipment");
      }
    }
    const muscles=getArenaMuscles(slug);
    for(const target of [...muscles.primary,...muscles.secondary]) assert.ok(muscleLabels[target],target);
  }
  for(const slug of [ids[0],ids[4]]){
    assert.ok(getTechniqueClip(slug).poses.every(pose=>pose[7][1]===194),slug+" loses its floor support");
  }
  const pullUp=getTechniqueClip(ids[3]).poses;
  assert.ok(pullUp[0][0][1]>pullUp[0][4][1]&&pullUp[1][0][1]+11.5<pullUp[1][4][1],"strict pull-up should clearly finish with the chin above the bar");
  const row=getTechniqueClip(ids[2]).poses;
  assert.deepEqual(row[0][6],row[1][6]);
  assert.ok(row[1][1][1]<row[0][1][1],"shoulders rise toward the bar");
});

test("the three new skill guides add push, hanging core and a low support hold without new Workout or XP IDs",()=>{
  const ids=[
    "calisthenics-parallel-bar-dip","calisthenics-hanging-knee-raise","calisthenics-tuck-support",
  ];
  for (const slug of ids){
    assert.ok(isArenaCalisthenicsExercise(slug));
    assert.ok(!starterExercises.some(exercise=>exercise.slug===slug));
    const guide=arenaGuide.find(exercise=>exercise.slug===slug);
    assert.ok(guide?.instructions.length>90&&guide?.cue.length>40,slug);
    assert.match(guide.equipment,/Fest montierte?|Niedrige rutschfeste/,slug);
    assert.equal(new URL(guide.source).protocol,"https:");
    const clip=getTechniqueClip(slug);
    assert.equal(new Set(clip.labels).size,3,slug);
    assert.equal(new Set(clip.poses.map(pose=>JSON.stringify(pose))).size,3,slug);
    assert.ok(clip.equipmentPaths.length,slug);
    for(const poses of [clip.poses,clip.farPoses]){
      for(const pose of poses){
        assert.ok(pose.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=20&&x<=240&&y>=22&&y<=198),slug);
        assert.deepEqual(pose[4],poses[0][4],slug+" loses fixed grip");
      }
    }
    const muscles=getArenaMuscles(slug);
    for(const target of [...muscles.primary,...muscles.secondary]) assert.ok(muscleLabels[target],target);
  }
  assert.ok(getTechniqueClip(ids[0]).poses[1][1][1]>getTechniqueClip(ids[0]).poses[0][1][1],"Dip lowers shoulders");
  assert.ok(getTechniqueClip(ids[1]).poses[1][5][1]<getTechniqueClip(ids[1]).poses[0][5][1],"knee raises");
  assert.ok(getTechniqueClip(ids[2]).poses[1][6][1]<getTechniqueClip(ids[2]).poses[0][6][1],"foot leaves floor");
});
