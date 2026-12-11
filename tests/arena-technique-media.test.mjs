import assert from "node:assert/strict";
import { test } from "node:test";
import manifest from "../lib/arena-technique-media.json" with {type:"json"};
import { checkArenaMediaManifest, getArenaMediaInventory } from "../scripts/audit-arena-technique-media.mjs";

const pilot=manifest[0];
const coverage=getArenaMediaInventory({
  workout:[{slug:"bodyweight-06",name:"Kniebeuge ohne Gewicht",category:"bodyweight"}],
  guide:[{slug:"mini-squat",name:"Mini-Kniebeuge am Stuhl",category:"Zuhause"}],
});
const other={...pilot,slug:"mini-squat",src:"/arena-media/mini-squat-v1.mp4",poster:"/arena-media/mini-squat-v1.webp"};
test("only exact reviewed variant is covered",()=>{
  assert.deepEqual(checkArenaMediaManifest(manifest,coverage),{
    total:2,realistic:1,pending:1,missing:[{slug:"mini-squat",name:"Mini-Kniebeuge am Stuhl",category:"Zuhause",surfaces:["guide"]}],
  });
});
test("unknown, duplicate or unsafe media names fail closed",()=>{
  assert.throws(()=>checkArenaMediaManifest([pilot,pilot],coverage),/duplicated/);
  assert.throws(()=>checkArenaMediaManifest([{...pilot,slug:"not-cataloged"}],coverage),/Unknown/);
  for(const src of [pilot.src,"https://external.invalid/mini-squat-v1.mp4","/arena-media/../mini-squat-v1.mp4","//external.invalid/mini-squat-v1.mp4"]){
    assert.throws(()=>checkArenaMediaManifest([{...other,src}],coverage),/exact local variant/);
  }
  assert.throws(()=>checkArenaMediaManifest([pilot,other],coverage),/reused video/);
  assert.throws(()=>checkArenaMediaManifest([pilot,{...other,videoSha256:"a".repeat(64)}],coverage),/reused poster/);
});
test("review, written notes and caption requirements are enforced",()=>{
  assert.throws(()=>checkArenaMediaManifest([{...pilot,type:"schematic"}],coverage),/review/);
  assert.throws(()=>checkArenaMediaManifest([{...pilot,notes:" "}],coverage),/technique notes/);
  assert.throws(()=>checkArenaMediaManifest([{...pilot,audio:"captioned"}],coverage),/requires captions/);
  assert.throws(()=>checkArenaMediaManifest([{...pilot,captions:{src:"https://external.invalid/demo.vtt"}}],coverage),/local caption/);
});
test("catalog counts one motion ID across surfaces; distinct variants remain separate",()=>{
  const move={slug:"demo-squat",name:"Demo",category:"Gym"};
  const groups=getArenaMediaInventory({workout:[move],guide:[move,{...move,slug:"demo-squat-wide"}]});
  assert.equal(groups.size,2);
  assert.deepEqual(groups.get(move.slug).surfaces,["workout","guide"]);
  assert.throws(()=>getArenaMediaInventory({workout:[move],guide:[{...move,name:"Different motion"}]}),/Conflicting/);
});
