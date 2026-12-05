import {test} from "node:test";
import assert from "node:assert/strict";
import {arenaGuideExpansion,arenaGuideExpansionAnatomy,arenaGuideExpansionClips} from "../lib/arenaGuideExpansion.mjs";
import {arenaGuide,findArenaGuide} from "../lib/arenaGuide.mjs";
import {getArenaMuscles} from "../lib/arenaMuscles.mjs";
import {getTechniqueClip,sampleTechniquePose} from "../lib/arenaTechniqueClips.mjs";

test("66 new library entries have their own distinct movement, instructions and mapped anatomy",()=>{
  assert.equal(arenaGuideExpansion.length,66);
  assert.equal(new Set(arenaGuideExpansion.map(e=>e.slug)).size,66);
  assert.equal(new Set(arenaGuide.map(e=>e.name)).size,arenaGuide.length);
  for(const entry of arenaGuideExpansion){
    const clip=getTechniqueClip(entry.slug);
    assert.equal(clip,arenaGuideExpansionClips[entry.slug],entry.slug);
    assert.equal(getArenaMuscles(entry.slug),arenaGuideExpansionAnatomy[entry.slug],entry.slug);
    assert.deepEqual(clip.title,entry.name);
    assert.equal(clip.cues.length,3);
    assert.ok(clip.cues.every(c=>c.length>25));
    assert.notDeepEqual(sampleTechniquePose(clip.poses,0,clip.betweenPoses).pose,sampleTechniquePose(clip.poses,.5,clip.betweenPoses).pose,entry.slug);
    assert.ok(findArenaGuide("all",entry.slug).some(e=>e.slug===entry.slug));
    if(entry.source) assert.equal(new URL(entry.source).protocol,"https:");
  }
  assert.equal(new Set(arenaGuideExpansion.map(e=>JSON.stringify(arenaGuideExpansionClips[e.slug].poses))).size,66);
});

test("the three variety batches cover fourteen exercises in each intended area, with usable poses and honest anatomy",()=>{
  const counts={"Mobilität":0,"Cardio":0,"Regeneration":0};
  const knownEntries=[
    "mobility-ankle-knee-to-wall","mobility-standing-adductor-shift","mobility-single-arm-doorway","mobility-elbows-in-shoulder-turn",
    "cardio-seated-heel-digs","cardio-opposite-hand-knee","cardio-ski-stride-no-hop","cardio-seated-side-toe-tap",
    "recovery-seated-neck-side-tilt","recovery-cross-body-shoulder","recovery-seated-hamstring-hinge","recovery-single-knee-hug",
    "mobility-standing-back-extension","mobility-quadruped-elbow-open","mobility-supported-hip-gate","mobility-seated-thoracic-extension",
    "cardio-rowing-ergometer","cardio-step-jack-no-jump","cardio-low-ankle-hops","cardio-forward-back-shuttle-walk",
    "recovery-palm-up-forearm","recovery-seated-triceps-overhead","recovery-side-lying-quad","recovery-supported-breathing",
    "mobility-thread-needle","mobility-seated-ankle-tilt","mobility-seated-scapular-squeeze","mobility-seated-hip-rotation-single","mobility-prayer-wrist-slide","mobility-standing-side-hand-slide",
    "cardio-treadmill-gentle-incline","cardio-seated-arm-ergometer","cardio-aqua-side-steps","cardio-grapevine-cross-step","cardio-alternating-heel-curl","cardio-march-quarter-turn",
    "recovery-seated-butterfly","recovery-wall-calf-bent-knee","recovery-palm-down-forearm","recovery-seated-figure-four","recovery-kneeling-lat-chair","recovery-supine-goalpost-open",
  ];
  for(const slug of knownEntries){
    const exercise=arenaGuide.find(item=>item.slug===slug);
    const clip=getTechniqueClip(slug);
    assert.ok(exercise&&clip&&counts[exercise.category]!==undefined,slug);
    counts[exercise.category]++;
    assert.equal(getArenaMuscles(slug).kind,exercise.category==="Cardio"?"movement":"mobility",slug);
    assert.equal(clip.labels.length,3,slug);
    assert.equal(new Set(clip.labels).size,3,slug);
    assert.ok(clip.farPoses,slug);
    for(const key of ["poses","farPoses"]){
      assert.equal(clip[key].length,3,slug);
      for(const pose of clip[key]){
        assert.equal(pose.length,8,slug);
        assert.ok(pose.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=20&&x<=240&&y>=22&&y<=198),slug);
      }
    }
  }
  assert.deepEqual(counts,{"Mobilität":14,"Cardio":14,"Regeneration":14});
});
