import test from "node:test";
import assert from "node:assert/strict";
import {arenaVariedGuideMoves} from "../lib/arenaVariedGuideMoves.mjs";
import {arenaGuide,findArenaGuide} from "../lib/arenaGuide.mjs";
import {getArenaMuscles,muscleLabels} from "../lib/arenaMuscles.mjs";
import {getTechniqueClip} from "../lib/arenaTechniqueClips.mjs";
import {isArenaCalisthenicsExercise} from "../lib/arenaCalisthenics.mjs";

const exact={
  "gym-close-grip-bench-press":["gym","close grip bench press"],
  "gym-standing-barbell-curl":["gym","langhantelcurl"],
  "gym-two-kettlebell-front-squat":["gym","frontkniebeuge"],
  "home-lateral-mini-band-walk":["bodyweight","lateral band walk"],
  "home-bent-knee-hip-extension":["bodyweight","donkey kick"],
  "home-standing-resistance-band-row":["bodyweight","standing tubing row"],
  "calisthenics-underhand-chin-up":["bodyweight","chinup"],
  "calisthenics-offset-pushup":["bodyweight","staggered pushup"],
  "mobility-side-to-side-wrist":["recovery","radial ulnar deviation"],
  "mobility-forearm-wall-slide":["recovery","wandgleiten"],
  "cardio-nordic-walking":["cardio","stockgehen"],
  "cardio-figure-eight-walk":["cardio","figure eight walk"],
  "recovery-seated-calf-stretch-strap":["regeneration","wadendehnung gurt"],
  "recovery-seated-towel-toe-curl":["regeneration","toe curl"],
  "recovery-neck-gentle-diagonal-gaze":["regeneration","nacken diagonal"],
};

test("15 exercises work with the same search, muscle and clip entry points used by Arena",()=>{
  assert.equal(arenaVariedGuideMoves.length,15);
  assert.deepEqual(Object.fromEntries(Object.entries(Object.groupBy(arenaVariedGuideMoves,x=>x.exercise.category)).map(([key,value])=>[key,value.length])),
    {Gym:3,Zuhause:5,"Mobilität":2,Cardio:2,Regeneration:3});
  assert.equal(arenaVariedGuideMoves.filter(x=>isArenaCalisthenicsExercise(x.exercise.slug)).length,2);
  assert.equal(new Set(arenaGuide.map(x=>x.slug)).size,arenaGuide.length);
  assert.equal(new Set(arenaGuide.map(x=>x.name)).size,arenaGuide.length);
  for(const {exercise,anatomy,clip} of arenaVariedGuideMoves){
    const {slug}=exercise;
    assert.ok(findArenaGuide(...exact[slug]).some(x=>x.slug===slug),slug);
    assert.equal(getArenaMuscles(slug),anatomy,slug);
    assert.equal(getTechniqueClip(slug),clip,slug);
    assert.equal(new URL(exercise.source).protocol,"https:",slug);
    assert.equal(clip.labels.length,3,slug);
    assert.notDeepEqual(clip.poses[0],clip.poses[1],slug);
    assert.equal(new Set([...anatomy.primary,...anatomy.secondary]).size,anatomy.primary.length+anatomy.secondary.length,slug);
    for(const muscle of [...anatomy.primary,...anatomy.secondary]) assert.ok(muscleLabels[muscle],slug);
    for(const series of [clip.poses,clip.farPoses]) for(const frame of series){
      assert.equal(frame.length,8,slug);
      assert.ok(frame.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=20&&x<=241&&y>=18&&y<=198),slug);
    }
    assert.ok(!("videoUrl" in exercise)&&!("videoUrl" in clip),slug);
  }
  assert.deepEqual(findArenaGuide("gym","stockgehen"),[]);
  assert.deepEqual(findArenaGuide("cardio","donkey kick"),[]);
});
