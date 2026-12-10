import {test} from "node:test";
import assert from "node:assert/strict";
import {arenaGuideExpansion,arenaGuideExpansionAnatomy,arenaGuideExpansionClips} from "../lib/arenaGuideExpansion.mjs";
import {arenaGuide,findArenaGuide} from "../lib/arenaGuide.mjs";
import {getArenaMuscles} from "../lib/arenaMuscles.mjs";
import {getTechniqueClip,sampleTechniquePose} from "../lib/arenaTechniqueClips.mjs";

test("154 new library entries have their own distinct movement, instructions and mapped anatomy",()=>{
  assert.equal(arenaGuideExpansion.length,154);
  assert.equal(new Set(arenaGuideExpansion.map(e=>e.slug)).size,154);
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
  assert.equal(new Set(arenaGuideExpansion.map(e=>JSON.stringify(arenaGuideExpansionClips[e.slug].poses))).size,154);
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

test("nine distinct mobility clips preserve the baseline mobility batch",()=>{
  const ids=[
    "mobility-cat-cow","mobility-seated-palm-turn","mobility-single-arm-circles","mobility-supported-standing-foot-roll",
    "mobility-90-90-hip-hinge","mobility-shoulder-towel-assisted-reach","mobility-prone-forearm-chest-lift",
    "mobility-seated-chin-glide","mobility-seated-elbow-bend-and-open",
  ];
  assert.equal(arenaGuide.filter(item=>item.category==="Mobilität").length,42);
  for(const id of ids){
    const exercise=arenaGuide.find(item=>item.slug===id);
    const clip=getTechniqueClip(id);
    assert.equal(exercise?.category,"Mobilität",id);
    assert.equal(getArenaMuscles(id).kind,"mobility",id);
    assert.equal(new Set(clip.labels).size,3,id);
    assert.notDeepEqual(clip.poses[1],clip.poses[2],id);
    for(const series of [clip.poses,clip.farPoses]) for(const pose of series){
      assert.equal(pose.length,8,id);
      assert.ok(pose.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=20&&x<=240&&y>=22&&y<=198),id);
    }
  }
  assert.deepEqual(getTechniqueClip(ids[0]).torsoCurve,[0,-22,13]);
  assert.equal(new Set(getTechniqueClip(ids[1]).handTips.map(point=>point[1])).size,3);
  assert.equal(getTechniqueClip(ids[5]).dynamicLine,"hands-between");
});

test("sixteen three-phase clips preserve the baseline Cardio batch with distinct equipment and movement",()=>{
  const ids=[
    "cardio-independent-pedal-stepper","cardio-recumbent-bike","cardio-air-bike-arms-and-legs","cardio-skierg-double-pole",
    "cardio-stairmill-continuous","cardio-battle-rope-alternating-waves","cardio-basic-jump-rope","cardio-seated-alternating-forward-reach",
    "cardio-three-point-foot-tap","cardio-two-foot-lateral-line-hop","cardio-controlled-jumping-jack","cardio-v-step-floor",
    "cardio-shallow-water-jog-in-place","cardio-lateral-step-over-platform","cardio-rear-toe-tap-with-reach","cardio-seated-side-knee-and-rib",
  ];
  assert.equal(arenaGuide.filter(item=>item.category==="Cardio").length,42);
  for(const id of ids){
    const exercise=arenaGuide.find(item=>item.slug===id);
    const clip=getTechniqueClip(id);
    assert.equal(exercise?.category,"Cardio",id);
    assert.equal(getArenaMuscles(id).kind,"movement",id);
    assert.equal(new Set(clip.labels).size,3,id);
    assert.equal(new Set(clip.poses.map(x=>JSON.stringify(x))).size,3,id);
    for(const series of [clip.poses,clip.farPoses]) for(const pose of series){
      assert.equal(pose.length,8,id);
      assert.ok(pose.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=20&&x<=240&&y>=22&&y<=198),id);
    }
  }
  for(const id of ids.slice(0,3)) assert.equal(getTechniqueClip(id).pedalPlates,true,id);
  assert.equal(getTechniqueClip(ids[2]).leverPivots.length,2);
  assert.equal(getTechniqueClip(ids[3]).cableAnchors.length,2);
  assert.ok(getTechniqueClip(ids[5]).battleRopeAnchor);
  assert.equal(new Set(getTechniqueClip(ids[6]).jumpRopeArc).size,3);
  assert.equal(getTechniqueClip(ids[13]).equipmentPaths.length,1);
});

test("nineteen gentle, distinct activities preserve the baseline recovery batch",()=>{
  const suffixes=[
    "roller-calf","roller-front-thigh","roller-back-thigh","roller-glutes","roller-upper-back-supported","soft-ball-sole","soft-ball-wall-upper-back",
    "seated-neck-forward-release","biceps-wall-low-reach","supported-front-shin","standing-hip-flexor-supported","seated-toe-extension",
    "seated-finger-open-close","seated-upper-back-hug","side-lying-rib-reach","prone-resting-breath","supported-arm-pendulum","seated-palm-self-massage","standing-soft-arm-breath",
  ];
  assert.equal(arenaGuide.filter(item=>item.category==="Regeneration").length,41);
  for(const [index,suffix] of suffixes.entries()){
    const id="recovery-"+suffix,exercise=arenaGuide.find(item=>item.slug===id),clip=getTechniqueClip(id);
    assert.equal(exercise?.category,"Regeneration",id);
    assert.equal(getArenaMuscles(id).kind,"mobility",id);
    assert.equal(new Set(clip.labels).size,3,id);
    assert.equal(new Set(clip.poses.map(x=>JSON.stringify(x))).size,3,id);
    assert.equal(clip.recoveryPad?.kind,index<5?"roller":index<7?"ball":undefined,id);
    for(const series of [clip.poses,clip.farPoses]) for(const pose of series){
      assert.equal(pose.length,8,id);
      assert.ok(pose.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=20&&x<=240&&y>=22&&y<=198),id);
    }
  }
  assert.deepEqual(getArenaMuscles("recovery-soft-ball-sole").primary,["feet"]);
  assert.deepEqual(getArenaMuscles("recovery-seated-palm-self-massage").primary,["hands"]);
});
