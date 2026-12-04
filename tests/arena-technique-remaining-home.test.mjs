import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { remainingHomeTechniqueClips as clips } from "../lib/arenaTechniqueRemainingHome.mjs";
import { arenaGuide } from "../lib/arenaGuide.mjs";
import { arenaGuideExpansion } from "../lib/arenaGuideExpansion.mjs";
const initialGuide=arenaGuide.filter(e=>!arenaGuideExpansion.some(extra=>extra.slug===e.slug));
import { bodyweightTechniqueClips } from "../lib/arenaBodyweightClips.mjs";
import { mobilityCardioRecoveryClips } from "../lib/arenaTechniqueMobilityCardioRecovery.mjs";

const prior = new Set([...Object.keys(bodyweightTechniqueClips),...Object.keys(mobilityCardioRecoveryClips),
  "bodyweight-01","bodyweight-06","bodyweight-12","bodyweight-30","chair-stand","supported-heel","biceps-water","chair-knee-extension"]);
const exercises=readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");

test("covers every remaining Arena bodyweight / Zuhause library item, preserving earlier clips",()=>{
  const existingWorkouts=Array.from(exercises.matchAll(/"slug": "(bodyweight-[0-9]+)"/g),m=>m[1]);
  const existingGuide=initialGuide.filter(e=>e.category==="Zuhause").map(e=>e.slug);
  const uncovered=[...existingWorkouts,...existingGuide].filter(id=>!prior.has(id)).sort();
  assert.equal(uncovered.length,24);
  assert.deepEqual(Object.keys(clips).sort(),uncovered);
});
test("all stage explanations and figures are specific and inside the renderer viewport",()=>{
  for(const [id,clip] of Object.entries(clips)){
    assert.equal(new Set(clip.labels).size,3,id);
    assert.equal(new Set(clip.cues).size,3,id);
    assert.notDeepEqual(clip.poses[0],clip.poses[1],id);
    for(const frame of [...clip.poses,...(clip.farPoses??[]),...(clip.betweenPoses??[]),...(clip.farBetweenPoses??[])].filter(Boolean)){
      assert.equal(frame.length,8,id);
      for(const [x,y] of frame) assert.ok(x>=20&&x<=236&&y>=16&&y<=203,id);
    }
  }
  assert.notDeepEqual(clips["bodyweight-04"].poses,clips["bodyweight-05"].poses);
  assert.notDeepEqual(clips["bodyweight-08"].poses,clips["bodyweight-09"].poses);
  assert.notDeepEqual(clips["bodyweight-08"].poses,clips["bodyweight-11"].poses);
});
test("push supports, split stance, single-leg bridge, and band anchors stay accurate",()=>{
  for(const id of ["bodyweight-04","bodyweight-05","knee-push-up"]){
    assert.deepEqual(clips[id].poses[0][4],clips[id].poses[1][4],id);
    assert.deepEqual(clips[id].poses[0][6],clips[id].poses[1][6],id);
  }
  const split=clips["bodyweight-11"];
  assert.deepEqual(split.poses[0].slice(6),split.poses[1].slice(6));
  assert.deepEqual(split.farPoses[0].slice(6),split.farPoses[1].slice(6));
  const bridge=clips["bodyweight-13"];
  assert.deepEqual(bridge.farPoses[0].slice(6),bridge.farPoses[1].slice(6));
  assert.notDeepEqual(bridge.poses[0][6],bridge.poses[1][6]);
  const band=clips["seated-band-row"];
  assert.equal(band.dynamicLine,"shoes-to-hands");
  assert.deepEqual(band.poses[0].slice(6),band.poses[1].slice(6));
  assert.notDeepEqual(band.poses[0][4],band.poses[1][4]);
  const crawl=clips["bodyweight-27"];
  assert.deepEqual(crawl.poses[0][6],crawl.poses[1][6]);
  assert.deepEqual(crawl.farPoses[0][4],crawl.farPoses[1][4]);
  assert.notDeepEqual(crawl.farPoses[0][6],crawl.farPoses[1][6]);
  assert.notDeepEqual(crawl.poses[0][4],crawl.poses[1][4]);
});
