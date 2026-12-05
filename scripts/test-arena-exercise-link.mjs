import assert from "node:assert/strict";
import {accountLoginDestination, arenaExerciseHref, arenaExerciseLoginHref, normalizeArenaExerciseSlug} from "../lib/arenaExerciseLink.ts";

assert.equal(normalizeArenaExerciseSlug("bodyweight-06"), "bodyweight-06");
assert.equal(normalizeArenaExerciseSlug("arm-reach"), "arm-reach");
for(const invalid of [null,"","https://example.com","//example.com","a/b","a?b","a#b","a b","a--b","A","a".repeat(91),"%2fpath"]) {
  assert.equal(normalizeArenaExerciseSlug(invalid),null);
}
assert.equal(arenaExerciseHref("bodyweight-06"),"/arena?uebung=bodyweight-06");
assert.equal(arenaExerciseLoginHref("arm-reach"),"/login?weiter=arena&uebung=arm-reach");
const dest=query=>accountLoginDestination(new URLSearchParams(query));
assert.equal(dest("weiter=tipps"),"/pro-tipps");
assert.equal(dest("weiter=arena&uebung=bodyweight-06"),"/arena?uebung=bodyweight-06");
assert.equal(dest("weiter=arena&uebung=https%3A%2F%2Fexample.com"),"/");
assert.equal(dest("weiter=arena&uebung=%2F%2Fexample.com"),"/");
assert.equal(dest("weiter=https%3A%2F%2Fexample.com"),"/");
assert.equal(dest(""),"/");
console.log("Arena exercise link and fixed internal login destinations: passed");
