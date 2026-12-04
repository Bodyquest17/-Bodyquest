import test from "node:test";
import assert from "node:assert/strict";
import {healthGroupFor,healthGroups,resolveHealthView} from "../lib/healthSections.mjs";
test("Health displays one view across four topics and preserves every existing deep link",()=>{
  const direct=["health-food","health-meals","health-water","health-steps","health-sleep","health-coach","health-lexicon","health-supplements","health-notes"];
  const all=healthGroups.flatMap(group=>group.views.map(([id])=>id));
  assert.equal(healthGroups.length,4);
  assert.equal(new Set(all).size,11);
  for (const id of direct) assert.equal(resolveHealthView("#"+id),id);
  assert.equal(resolveHealthView("#health-water-reminder"),"health-water");
  assert.equal(resolveHealthView("#health-food-search"),"health-food");
  assert.equal(resolveHealthView("#health-lex-question"),"health-coach");
  assert.equal(resolveHealthView("#about:blank"),"health-overview");
  assert.equal(healthGroupFor("health-supplements").id,"nutrition");
  assert.equal(healthGroupFor("health-meals").id,"nutrition");
  assert.equal(healthGroupFor("health-notes").id,"daily");
});
