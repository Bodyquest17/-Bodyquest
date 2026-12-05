import test from "node:test";
import assert from "node:assert/strict";
import { arenaGuide, findArenaGuide } from "../lib/arenaGuide.mjs";

test("the guide has 154 distinct entries with specific cues in five categories", () => {
  assert.equal(arenaGuide.length,154);
  assert.equal(new Set(arenaGuide.map(x=>x.slug)).size,154);
  assert.equal(new Set(arenaGuide.map(x=>x.category)).size,5);
  assert.ok(arenaGuide.every(x=>x.instructions.length>28 && x.cue.length>15));
});
test("filters and search work together and accept unaccented keywords", () => {
  assert.equal(findArenaGuide("cardio","").length,40);
  assert.ok(findArenaGuide("recovery","wade").some(x=>x.slug==="wall-calf"));
  assert.deepEqual(findArenaGuide("cardio","Kurzhantel"),[]);
  assert.equal(findArenaGuide("gym","floor-press")[0].slug,"floor-press");
  assert.equal(findArenaGuide("all","zugiges gehen")[0].slug,"easy-walk");
});

test("new guidance covers all training filters and remains searchable", () => {
  for (const [category, query, slug] of [
    ["bodyweight", "trainingsband", "seated-band-row"],
    ["gym", "seilzug", "cable-high-row"],
    ["recovery", "huftbeuger", "half-kneeling-hip-flexor"],
    ["cardio", "joggen", "walk-jog-easy"],
    ["quick", "tanzen", "dance-no-jumps"],
  ]) {
    assert.ok(findArenaGuide(category,query).some(x=>x.slug===slug), `${category}: ${slug}`);
  }
});

test("the dedicated regeneration space is searchable and separate from Mobility and Cardio", () => {
  const entries = findArenaGuide("regeneration","");
  assert.equal(entries.length,40);
  assert.ok(entries.every(x=>x.category==="Regeneration"&&x.slug.startsWith("recovery-")));
  assert.equal(findArenaGuide("regeneration","sprunggelenk")[0].slug,"recovery-ankle");
  assert.deepEqual(findArenaGuide("regeneration","Kurzhantel"),[]);
  assert.ok(findArenaGuide("recovery","").every(x=>x.category==="Mobilität"));
  assert.ok(findArenaGuide("cardio","").every(x=>x.category==="Cardio"));
});
