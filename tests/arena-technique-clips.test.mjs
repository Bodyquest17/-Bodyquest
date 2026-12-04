import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { arenaGuide } from "../lib/arenaGuide.mjs";
import { clipProgress, getTechniqueClip, sampleTechniquePose, techniqueClips, TECHNIQUE_CLIP_MS } from "../lib/arenaTechniqueClips.mjs";

test("every advertised clip is original pose data for an existing exercise",()=>{
  const existing=new Set(arenaGuide.map(x=>x.slug));
  const workouts=readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
  for(const match of workouts.matchAll(/"slug": "([^"]+)"/g)) existing.add(match[1]);
  assert.ok(Object.keys(techniqueClips).length>=45);
  for(const [slug,clip] of Object.entries(techniqueClips)){
    assert.ok(existing.has(slug),slug);
    assert.ok(clip.labels.every(Boolean),slug);
    assert.ok(clip.cues.every(Boolean),slug);
    assert.notDeepEqual(clip.poses[0],clip.poses[1]);
    const frames=[...clip.poses,...(clip.farPoses??[]),...(clip.betweenPoses??[]),...(clip.farBetweenPoses??[])].filter(Boolean);
    for(const frame of frames){
      assert.equal(frame.length,8);
      for(const [x,y] of frame) assert.ok(x>=10&&x<=250&&y>=12&&y<=204,slug);
    }
  }
  assert.equal(getTechniqueClip("constructor"),null);
  assert.equal(getTechniqueClip("wrong-exercise"),null);
});
test("manual phases and one-shot clip remain aligned and stabilize at the endpoints",()=>{
  assert.equal(TECHNIQUE_CLIP_MS,4800);
  assert.deepEqual([0,.5,1].map(n=>clipProgress(n).phase),[0,1,2]);
  const clip=getTechniqueClip("bodyweight-06");
  assert.deepEqual(sampleTechniquePose(clip.poses,-1).pose,clip.poses[0]);
  assert.deepEqual(sampleTechniquePose(clip.poses,.5).pose,clip.poses[1]);
  assert.deepEqual(sampleTechniquePose(clip.poses,2).pose,clip.poses[2]);
  assert.deepEqual(sampleTechniquePose(clip.poses,NaN).pose,clip.poses[0]);
  const between=sampleTechniquePose(clip.poses,.34).pose;
  assert.ok(between[2][0]<clip.poses[0][2][0]&&between[2][0]>clip.poses[1][2][0]);
});
test("contact points stay pinned where an exercise demands it",()=>{
  for(const slug of ["bodyweight-01","bodyweight-06","chair-stand","bodyweight-12","hip-hinge-wall"]){
    const clip=getTechniqueClip(slug);
    assert.deepEqual(clip.poses[0].slice(6),clip.poses[1].slice(6),slug);
  }
  const wall=getTechniqueClip("bodyweight-01");
  assert.deepEqual(wall.poses[0][4],wall.poses[1][4]);
  const bridge=getTechniqueClip("bodyweight-12");
  assert.deepEqual(bridge.poses[0].slice(0,2),bridge.poses[1].slice(0,2));
  const heel=getTechniqueClip("supported-heel");
  assert.deepEqual(heel.poses[0][7],heel.poses[1][7]);
  assert.ok(heel.poses[1][6][1]<heel.poses[0][6][1]);
  const curl=getTechniqueClip("gym-15");
  assert.deepEqual(curl.poses[0][3],curl.poses[1][3]);
});

test("cardio support, forearm contact and seated ankle motion stay distinct",()=>{
  const march=getTechniqueClip("bodyweight-30");
  assert.deepEqual(march.supportPose,march.poses[0]);
  assert.ok(march.poses[1][6][1]<march.poses[0][6][1]);
  const slide=getTechniqueClip("face-scart");
  for (const point of [3,4]) {
    assert.equal(slide.poses[0][point][0],slide.poses[1][point][0]);
    assert.ok(slide.poses[1][point][1]<slide.poses[0][point][1]);
  }
  assert.deepEqual(slide.poses[0].slice(5),slide.poses[1].slice(5));
  const ankle=getTechniqueClip("recovery-ankle");
  assert.ok(ankle.supportPose);
  assert.deepEqual(ankle.poses[0].slice(0,7),ankle.poses[1].slice(0,7));
  assert.notDeepEqual(ankle.poses[0][7],ankle.poses[1][7]);
});

test("part-way key frames preserve curved paths and existing phase labels",()=>{
  const base=getTechniqueClip("bodyweight-03").poses;
  const mid=base[0].map(([x,y])=>[x+2,y-2]);
  assert.deepEqual(sampleTechniquePose(base,.34,[mid,null]).pose,mid);
  assert.equal(sampleTechniquePose(base,.34,[mid,null]).phase,1);
  assert.deepEqual(sampleTechniquePose(base,.5,[mid,null]).pose,base[1]);
  assert.deepEqual(sampleTechniquePose(base,1,[mid,null]).pose,base[2]);
});

test("press and calf demos pin the relevant contact points",()=>{
  for(const slug of ["bodyweight-02","bodyweight-03"]){
    const clip=getTechniqueClip(slug);
    assert.deepEqual(clip.poses[0][4],clip.poses[1][4],slug);
    assert.deepEqual(clip.poses[0].slice(6),clip.poses[1].slice(6),slug);
  }
  const calf=getTechniqueClip("bodyweight-14");
  assert.deepEqual(calf.poses[0][7],calf.poses[1][7]);
  assert.ok(calf.poses[1][6][1]<calf.poses[0][6][1]);
});
