import test from "node:test";
import assert from "node:assert/strict";
import { arenaGuide, findArenaGuide } from "../lib/arenaGuide.mjs";

test("the guide has 24 distinct entries with specific cues in four categories", () => {
  assert.equal(arenaGuide.length,24);
  assert.equal(new Set(arenaGuide.map(x=>x.slug)).size,24);
  assert.equal(new Set(arenaGuide.map(x=>x.category)).size,4);
  assert.ok(arenaGuide.every(x=>x.instructions.length>28 && x.cue.length>15));
});
test("filters and search work together and accept unaccented keywords", () => {
  assert.equal(findArenaGuide("cardio","").length,5);
  assert.ok(findArenaGuide("recovery","wade").some(x=>x.slug==="wall-calf"));
  assert.deepEqual(findArenaGuide("cardio","Kurzhantel"),[]);
  assert.equal(findArenaGuide("gym","floor-press")[0].slug,"floor-press");
  assert.equal(findArenaGuide("all","zugiges gehen")[0].slug,"easy-walk");
});
