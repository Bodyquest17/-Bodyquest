import {test} from "node:test";
import assert from "node:assert/strict";
import {arenaGuideExpansion,arenaGuideExpansionAnatomy,arenaGuideExpansionClips} from "../lib/arenaGuideExpansion.mjs";
import {arenaGuide,findArenaGuide} from "../lib/arenaGuide.mjs";
import {getArenaMuscles} from "../lib/arenaMuscles.mjs";
import {getTechniqueClip,sampleTechniquePose} from "../lib/arenaTechniqueClips.mjs";

test("24 new library entries have their own distinct movement, instructions and mapped anatomy",()=>{
  assert.equal(arenaGuideExpansion.length,24);
  assert.equal(new Set(arenaGuideExpansion.map(e=>e.slug)).size,24);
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
  assert.equal(new Set(arenaGuideExpansion.map(e=>JSON.stringify(arenaGuideExpansionClips[e.slug].poses))).size,24);
});
