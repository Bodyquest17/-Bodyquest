import test from "node:test";
import assert from "node:assert/strict";
import {arenaGymTechnique,getArenaGymTechnique} from "../lib/arenaGymTechnique.mjs";
import {localizedGymTechniqueIds,getArenaGymTechniqueLocale,arenaGymTechniqueNoteLocale} from "../lib/arenaGymTechniqueLocale.mjs";
test("all forty curated Gym IDs resolve distinct complete three-step English and Russian technique plus cue",()=>{
  assert.equal(localizedGymTechniqueIds.length,40);
  assert.equal(new Set(localizedGymTechniqueIds).size,40);
  const unique=new Set();
  for(const id of localizedGymTechniqueIds){
    const original=getArenaGymTechnique(id);
    assert.ok(original);
    for(const language of ["en","ru"]){
      const t=getArenaGymTechniqueLocale(id,language);
      assert.equal(t.steps.length,original.steps.length);
      const phrases=[...t.steps,t.cue];
      assert.ok(phrases.every(x=>x.length>16));
      assert.ok(phrases.every(x=>/\p{Script=Cyrillic}/u.test(x)===(language==="ru")));
      assert.ok(!unique.has(t.steps[0]));unique.add(t.steps[0]);
    }
    assert.equal(getArenaGymTechniqueLocale(id,"de"),null);
  }
  assert.equal(unique.size,80);
  assert.deepEqual([...localizedGymTechniqueIds].sort(),Object.keys(arenaGymTechnique).sort());
});
test("no fallthrough to a different exercise or mismatched language; localized anatomy notes align by ID",()=>{
  for(const slug of ["gym-31","bodyweight-06","toString",null])assert.equal(getArenaGymTechniqueLocale(slug,"ru"),null);
  for(const language of ["fr","ar",null])assert.equal(getArenaGymTechniqueLocale("gym-01",language),null);
  assert.deepEqual(Object.keys(arenaGymTechniqueNoteLocale.en),Object.keys(arenaGymTechniqueNoteLocale.ru));
  assert.match(getArenaGymTechniqueLocale("gym-06","en").cue,/behind your head/);
});
