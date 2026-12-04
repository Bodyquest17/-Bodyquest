import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mobilityCardioRecoveryClips as clips } from "../lib/arenaTechniqueMobilityCardioRecovery.mjs";
import { arenaGuide } from "../lib/arenaGuide.mjs";
import { arenaGuideExpansion } from "../lib/arenaGuideExpansion.mjs";
const initialGuide=arenaGuide.filter(e=>!arenaGuideExpansion.some(extra=>extra.slug===e.slug));

const source=readFileSync(new URL("../app/(member)/arena/page.tsx",import.meta.url),"utf8");
const guideAlready=["face-scart","hip-hinge-wall","recovery-ankle"];
const workoutAlready=["bodyweight-12","bodyweight-30"];

test("covers all remaining current Cardio, Mobility and Regeneration moves without replacing originals",()=>{
  const expectedGuide=initialGuide.filter(e=>["Mobilität","Cardio","Regeneration"].includes(e.category)&&!guideAlready.includes(e.slug)).map(e=>e.slug);
  const cardioIds=source.match(/const cardioWorkoutSlugs = new Set\(\[(.*?)\]\)/)?.[1].match(/bodyweight-\d\d/g)??[];
  assert.ok(cardioIds.length, "Arena cardio slugs are missing from the census");
  const expected=[...new Set([...expectedGuide,...cardioIds,"bodyweight-18","bodyweight-19"])].filter(slug=>!workoutAlready.includes(slug));
  assert.equal(expected.length,25);
  assert.deepEqual(Object.keys(clips).sort(),expected.sort());
  for(const slug of [...guideAlready,...workoutAlready]) assert.equal(Object.hasOwn(clips,slug),false);
});
test("supplemental clips contain distinct phase instruction and coordinate data",()=>{
  for(const [slug,clip] of Object.entries(clips)) {
    assert.equal(clip.labels.length,3,slug);
    assert.equal(clip.cues.length,3,slug);
    assert.equal(new Set(clip.labels).size,3,slug);
    assert.equal(new Set(clip.cues).size,3,slug);
    assert.notDeepEqual(clip.poses[0],clip.poses[1],slug);
    for(const frame of [...clip.poses,...(clip.farPoses??[]),...(clip.betweenPoses??[]),...(clip.farBetweenPoses??[])].filter(Boolean)){
      assert.equal(frame.length,8,slug);
      for(const [x,y] of frame) assert.ok(x>=20&&x<=235&&y>=16&&y<=201,`${slug}: ${x},${y}`);
    }
  }
  assert.notDeepEqual(clips["stationary-bike"].equipmentPaths,clips["bike-outdoor-easy"].equipmentPaths);
  assert.notDeepEqual(clips["easy-walk"].poses,clips["aqua-walk"].poses);
  assert.notDeepEqual(clips["low-step-touch"].poses,clips["bodyweight-29"].poses);
  assert.notDeepEqual(clips["stairs"].equipmentPaths,clips["bodyweight-23"].equipmentPaths);
});
test("related featured motions hold their physical contact points, and circular motions provide quarter frames",()=>{
  for(const slug of ["bodyweight-19","bodyweight-18"]) {
    const clip=clips[slug];
    assert.deepEqual(clip.poses[0][4],clip.poses[1][4],slug);
    assert.notDeepEqual(clip.farPoses[0][4],clip.farPoses[1][4],slug);
    assert.deepEqual(clip.farPoses[0].slice(5),clip.farPoses[1].slice(5),slug);
    assert.notDeepEqual(clip.poses[0].slice(5),clip.poses[1].slice(5),slug);
  }
  const calf=clips["wall-calf"];
  assert.deepEqual(calf.poses[0][6],calf.poses[1][6]);
  assert.deepEqual(calf.farPoses[0][6],calf.farPoses[1][6]);
  for(const slug of ["stationary-bike","bike-outdoor-easy","elliptical","ankle-circle"]) {
    const clip=clips[slug];
    assert.equal(clip.betweenPoses?.length,2,slug);
    assert.notDeepEqual(clip.betweenPoses[0],clip.betweenPoses[1],slug);
  }
});
