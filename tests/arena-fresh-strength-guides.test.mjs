import {test} from "node:test";
import assert from "node:assert/strict";
import {arenaGuide,findArenaGuide} from "../lib/arenaGuide.mjs";
import {arenaGymFreshMoves} from "../lib/arenaGymFreshMoves.mjs";
import {arenaHomeFreshMoves} from "../lib/arenaHomeFreshMoves.mjs";
import {getArenaMuscles} from "../lib/arenaMuscles.mjs";
import {getTechniqueClip} from "../lib/arenaTechniqueClips.mjs";

test("adds ten different strength guides with real three-phase diagrams, without changing workout IDs",()=>{
  assert.equal(arenaGymFreshMoves.length,5);
  assert.equal(arenaHomeFreshMoves.length,5);
  const added=[...arenaGymFreshMoves,...arenaHomeFreshMoves];
  assert.equal(new Set(added.map(x=>x.exercise.slug)).size,10);
  assert.equal(new Set(added.map(x=>x.exercise.name)).size,10);
  for(const item of added){
    const {exercise,anatomy,clip}=item;
    assert.equal(arenaGuide.filter(x=>x.slug===exercise.slug).length,1);
    assert.ok(!/^(gym|bodyweight)-\d+$/.test(exercise.slug));
    assert.ok(clip.cues.every(c=>c.length>25),exercise.slug);
    assert.equal(getArenaMuscles(exercise.slug),anatomy);
    assert.equal(getTechniqueClip(exercise.slug),clip);
    assert.equal(clip.poses.length,3);
    assert.notDeepEqual(clip.poses[0],clip.poses[1],exercise.slug);
    assert.equal(new Set(clip.labels).size,3);
    assert.ok(clip.poses.flat().every(([x,y])=>x>=10&&x<=250&&y>=10&&y<=206),exercise.slug);
  }
  assert.ok(arenaGymFreshMoves.every(x=>x.exercise.category==="Gym"));
  assert.ok(arenaHomeFreshMoves.every(x=>x.exercise.category==="Zuhause"));
  assert.equal(findArenaGuide("gym","").length,20); // + 30 unchanged starter workout items
  assert.equal(findArenaGuide("bodyweight","").length,32); // + 30 unchanged starter items
});
