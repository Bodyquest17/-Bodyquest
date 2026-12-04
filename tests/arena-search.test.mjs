import {test} from "node:test";
import assert from "node:assert/strict";
import {matchesArenaExercise as matches} from "../lib/arenaSearch.mjs";
import {findArenaGuide} from "../lib/arenaGuide.mjs";

const pushup={name:"Erhöhte Liegestütze",equipment:"Eigengewicht",muscle:"Brust",category:"bodyweight",difficulty:"Anfänger"};
const bench={name:"Bankdrücken Langhantel",equipment:"Langhantel und Bank",muscle:"Brust",category:"gym"};
test("finds German exercise names with English aliases and flexible spelling",()=>{
  for (const q of ["pushups"," push-up  brust ", "liegestuetze", "erhohte liegestutze", "anfaenger ohne geraete"]) assert.ok(matches(pushup,q),q);
  for (const q of ["bench press", "langhantel bankdruecken", "brust fitnessstudio"]) assert.ok(matches(bench,q),q);
  assert.equal(matches(bench,"pushups"),false);
  assert.equal(matches(pushup,"brust langhantel"),false);
});
test("empty search does not hide exercises; guide category remains authoritative",()=>{
  assert.equal(matches(pushup,"  "),true);
  assert.equal(findArenaGuide("recovery","").every(x=>x.category==="Mobilität"),true);
  assert.deepEqual(findArenaGuide("recovery","nonexistent"),[]);
  assert.deepEqual(findArenaGuide("constructor",""),findArenaGuide("all",""));
});
