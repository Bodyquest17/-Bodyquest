import test from "node:test";
import assert from "node:assert/strict";
import { arenaGuide } from "../lib/arenaGuide.mjs";
import { arenaGuideExpansion } from "../lib/arenaGuideExpansion.mjs";
const initialGuide=arenaGuide.filter(e=>!arenaGuideExpansion.some(extra=>extra.slug===e.slug));
import { getArenaGymTechnique } from "../lib/arenaGymTechnique.mjs";
import { remainingGymTechniqueClips } from "../lib/arenaGymRemainingClips.mjs";

const missingGymNumbers=Array.from({length:30},(_,i)=>i+1).filter(i=>![15,16,24,26].includes(i));
const expectedWorkout=missingGymNumbers.map(i=>"gym-"+String(i).padStart(2,"0"));
const expectedLibrary=initialGuide.filter(item=>item.category==="Gym"&&item.slug!=="floor-press").map(item=>item.slug);

function validatePose(points) {
  assert.equal(points.length,8);
  for (const [x,y] of points) {
    assert.ok(Number.isFinite(x)&&x>=20&&x<=241,x);
    assert.ok(Number.isFinite(y)&&y>=14&&y<=206,y);
  }
  for(const [a,b] of [[1,3],[3,4],[2,5],[5,6],[6,7]]) {
    assert.ok(Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1])>=7,`collapsed ${a}-${b}`);
  }
}

test("all 35 missing Gym exercise slugs receive unique specific clips",()=>{
  assert.equal(expectedWorkout.length,26);
  assert.equal(expectedLibrary.length,9);
  assert.deepEqual(Object.keys(remainingGymTechniqueClips).sort(),[...expectedWorkout,...expectedLibrary].sort());
  assert.equal(new Set(Object.values(remainingGymTechniqueClips).map(item=>item.title)).size,35);
  assert.equal(new Set(Object.values(remainingGymTechniqueClips).map(item=>JSON.stringify([item.poses,item.farPoses]))).size,35);
  for(const [slug,clip] of Object.entries(remainingGymTechniqueClips)) {
    assert.equal(new Set(clip.labels).size,3,slug);
    assert.deepEqual(clip.cues,getArenaGymTechnique(slug).steps,slug);
    assert.deepEqual(clip.poses[0],clip.poses[2],slug);
    assert.notDeepEqual(clip.poses[0],clip.poses[1],slug);
  }
});

test("bounded near and far joints, optional midpoint arcs, and equipment data remain renderable",()=>{
  for(const clip of Object.values(remainingGymTechniqueClips)){
    for(const frame of [...clip.poses,...(clip.farPoses??[]),...(clip.betweenPoses??[]),...(clip.farBetweenPoses??[])]) {
      if(frame) validatePose(frame);
    }
    for(const [x,y] of clip.cableAnchors??[]){
      assert.ok(x>=20&&x<=240&&y>=20&&y<=195);
    }
    for(const path of clip.equipmentPaths??[]){
      assert.match(path,/^M[\d .mcqvhlszat\dMCLHVZ,-]+$/i);
    }
  }
});

test("compound and isolated exercises communicate different parts of the motion",()=>{
  const clips=remainingGymTechniqueClips;
  const [hipPress,hipPressEnd]=clips["gym-27"].poses;
  assert.ok(hipPressEnd[2][1]<hipPress[2][1]&&hipPressEnd[6][1]===hipPress[6][1]);
  const [curlProne,curlProneEnd]=clips["gym-23"].poses;
  assert.deepEqual(curlProne[5],curlProneEnd[5]);
  assert.ok(curlProneEnd[6][1]<curlProne[6][1]);
  const [pallof,pallofEnd]=clips["gym-30"].poses;
  assert.deepEqual(pallof.slice(0,3),pallofEnd.slice(0,3));
  assert.ok(pallofEnd[4][0]-pallof[4][0]>=35);
  assert.equal(clips["gym-02"].barbell,"side");
  assert.equal(clips["gym-06"].cableBar,true);
  assert.equal(clips["gym-20"].footPlate,true);
  for (const slug of ["gym-21","gym-22","gym-23"]) assert.equal(clips[slug].ankleRoller,true);
  for (const slug of ["gym-05","gym-07","gym-10","gym-17","gym-18","gym-29","gym-30","neutral-pull","cable-row-single","cable-lateral","cable-hammer","cable-high-row"]) {
    assert.ok(clips[slug].cableAnchors?.length,slug);
  }
});
