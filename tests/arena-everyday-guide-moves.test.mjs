import {test} from "node:test";
import assert from "node:assert/strict";
import {arenaEverydayGuideMoves} from "../lib/arenaEverydayGuideMoves.mjs";
import {arenaGuide,findArenaGuide} from "../lib/arenaGuide.mjs";
import {isArenaCalisthenicsExercise} from "../lib/arenaCalisthenics.mjs";
import {getArenaMuscles,muscleLabels} from "../lib/arenaMuscles.mjs";
import {getTechniqueClip} from "../lib/arenaTechniqueClips.mjs";

test("13 independent guides expand five areas, including two new Calisthenics cross-listings",()=>{
  assert.equal(arenaEverydayGuideMoves.length,13);
  assert.deepEqual(Object.fromEntries(Object.entries(Object.groupBy(arenaEverydayGuideMoves,x=>x.exercise.category)).map(([key,value])=>[key,value.length])),
    {Gym:3,Zuhause:5,"Mobilität":2,Cardio:2,Regeneration:1});
  assert.equal(arenaEverydayGuideMoves.filter(x=>isArenaCalisthenicsExercise(x.exercise.slug)).length,2);
  assert.equal(new Set(arenaEverydayGuideMoves.map(x=>JSON.stringify(x.clip.poses))).size,13);
  for(const {exercise,anatomy,clip} of arenaEverydayGuideMoves){
    const {slug}=exercise;
    assert.equal(arenaGuide.filter(x=>x.slug===slug).length,1,slug);
    assert.deepEqual(getArenaMuscles(slug),anatomy,slug);
    assert.deepEqual(getTechniqueClip(slug),clip,slug);
    assert.ok([...anatomy.primary,...anatomy.secondary].every(key=>muscleLabels[key]),slug);
    assert.equal(new Set(clip.labels).size,3,slug);
    assert.equal(new Set(clip.poses.map(x=>JSON.stringify(x))).size,3,slug);
    assert.ok(exercise.instructions.length>125&&exercise.cue.length>50,slug);
    assert.equal(new URL(exercise.source).protocol,"https:",slug);
    for(const frame of [...clip.poses,...clip.farPoses]){
      assert.equal(frame.length,8,slug);
      assert.ok(frame.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=10&&x<=250&&y>=10&&y<=206),slug);
    }
  }
});

test("specialized names resolve to the right movement and respect the category",()=>{
  const examples=[
    ["gym","single leg press","gym-machine-single-leg-press"],
    ["gym","rear delt fly","gym-incline-bench-rear-fly"],
    ["bodyweight","soleus raise","home-supported-bent-knee-calf-raise"],
    ["bodyweight","tuck l hang","calisthenics-tuck-l-hang"],
    ["recovery","shoulder flexion","mobility-assisted-front-arm-lift"],
    ["cardio","schwimmen","cardio-pool-easy-front-crawl"],
    ["regeneration","atementspannung","recovery-seated-supported-breathing"],
  ];
  for(const [category,query,slug] of examples){
    assert.ok(findArenaGuide(category,query).some(x=>x.slug===slug),query);
  }
  assert.deepEqual(findArenaGuide("gym","swimming front crawl"),[]);
});


test("crawl phases alternate arm actions; raised calves and assisted pull retain contact",()=>{
  const move=id=>arenaEverydayGuideMoves.find(x=>x.exercise.slug===id).clip;
  const swim=move("cardio-pool-easy-front-crawl");
  assert.ok(swim.poses[0][4][0]<swim.poses[0][1][0]&&swim.farPoses[0][4][0]>swim.farPoses[0][1][0]);
  assert.ok(swim.poses[1][4][0]>swim.poses[1][1][0]&&swim.farPoses[1][4][0]<swim.farPoses[1][1][0]);
  const calf=move("home-supported-bent-knee-calf-raise");
  assert.ok([...calf.poses,...calf.farPoses].every(frame=>frame[4][0]===161));
  const climb=move("calisthenics-foot-assisted-pullup");
  assert.ok(climb.poses.every(frame=>frame[4][1]===44&&frame[7][1]===195));
  assert.ok(climb.poses[1][0][1]+11.5<climb.poses[1][4][1]);
});
