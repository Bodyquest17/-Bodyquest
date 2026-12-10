import {test} from "node:test";
import assert from "node:assert/strict";
import {arenaPracticalGuideMoves} from "../lib/arenaPracticalGuideMoves.mjs";
import {arenaGuide,findArenaGuide} from "../lib/arenaGuide.mjs";
import {isArenaCalisthenicsExercise} from "../lib/arenaCalisthenics.mjs";
import {getArenaMuscles,muscleLabels} from "../lib/arenaMuscles.mjs";
import {getTechniqueClip} from "../lib/arenaTechniqueClips.mjs";

test("13 additive guides cover gym, home and four dedicated calisthenics entries",()=>{
  assert.equal(arenaPracticalGuideMoves.length,13);
  assert.deepEqual(Object.fromEntries(Object.entries(Object.groupBy(arenaPracticalGuideMoves,x=>x.exercise.category)).map(([key,value])=>[key,value.length])),
    {Gym:5,Zuhause:8});
  assert.equal(arenaPracticalGuideMoves.filter(x=>isArenaCalisthenicsExercise(x.exercise.slug)).length,4);
  for(const {exercise,anatomy,clip} of arenaPracticalGuideMoves){
    const {slug,name,category}=exercise;
    assert.equal(arenaGuide.filter(x=>x.slug===slug).length,1,slug);
    assert.ok(findArenaGuide(category==="Gym"?"gym":"bodyweight",name).some(x=>x.slug===slug),slug);
    assert.equal(getArenaMuscles(slug),anatomy,slug);
    assert.ok([...anatomy.primary,...anatomy.secondary].every(key=>muscleLabels[key]),slug);
    assert.equal(getTechniqueClip(slug),clip,slug);
    assert.equal(new Set(clip.labels).size,3,slug);
    assert.equal(new Set(clip.poses.map(x=>JSON.stringify(x))).size,3,slug);
    for(const frame of [...clip.poses,...clip.farPoses]){
      assert.equal(frame.length,8,slug);
      assert.ok(frame.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=10&&x<=250&&y>=10&&y<=206),slug);
    }
    assert.ok(exercise.instructions.length>130&&exercise.cue.length>50,slug);
    assert.equal(new URL(exercise.source).protocol,"https:",slug);
  }
  assert.equal(new Set(arenaPracticalGuideMoves.map(({clip})=>JSON.stringify(clip.poses))).size,13);
});

test("phase fixtures keep key support contacts while the intended body part moves",()=>{
  const move=id=>arenaPracticalGuideMoves.find(x=>x.exercise.slug===id).clip;
  for(const id of ["gym-renegade-row","home-knee-side-plank","calisthenics-feet-elevated-pushup"]){
    const {poses,farPoses}=move(id);
    assert.ok([poses,farPoses].every(series=>series.every(frame=>frame[6][0]===series[0][6][0]&&frame[6][1]===series[0][6][1])),id);
  }
  for(const id of ["gym-renegade-row","gym-one-arm-dumbbell-bench-press","home-band-external-rotation-standing"]){
    const {poses,farPoses}=move(id);
    assert.notDeepEqual(poses[0][4],poses[1][4],id);
    assert.ok(farPoses.every(p=>JSON.stringify(p[4])===JSON.stringify(farPoses[0][4])),id);
  }
  const negative=move("calisthenics-pullup-negative-step").poses;
  assert.ok(negative[0][0][1]+11.5<negative[0][4][1]);
  assert.ok(negative.every(p=>p[4][1]===32));
  assert.ok(negative[0][0][1]<negative[1][0][1]&&negative[1][0][1]<negative[2][0][1]);
  const calf=move("gym-leg-press-calf").poses;
  assert.ok(calf.every(p=>p[7][0]===195&&p[7][1]===134));
  assert.ok(calf[1][6][1]<calf[0][6][1]);
});
