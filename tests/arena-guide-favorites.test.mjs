import test from "node:test";
import assert from "node:assert/strict";
import {readGuideFavorites,selectGuideFavorites,toggleGuideFavorite} from "../lib/arenaGuideFavorites.mjs";
import {findArenaGuide} from "../lib/arenaGuide.mjs";

test("loads only unique known guide IDs and recovers from malformed storage", () => {
  assert.deepEqual(readGuideFavorites(null),[]);
  assert.deepEqual(readGuideFavorites('invalid'),[]);
  assert.deepEqual(readGuideFavorites('{"foo":"chair-stand"}'),[]);
  assert.deepEqual(readGuideFavorites('["chair-stand","chair-stand","recovery-walk",false,"unknown"]'),["chair-stand","recovery-walk"]);
});

test("toggles valid guides and intersects favorites with the current category and search", () => {
  const ids = toggleGuideFavorite(toggleGuideFavorite([],"chair-stand"),"recovery-walk");
  assert.deepEqual(toggleGuideFavorite(ids,"unknown"),ids);
  assert.deepEqual(toggleGuideFavorite(ids,"chair-stand"),["recovery-walk"]);
  assert.deepEqual(selectGuideFavorites(findArenaGuide("regeneration","ausgeh"),ids).map(item=>item.slug),["recovery-walk"]);
  assert.deepEqual(selectGuideFavorites(findArenaGuide("gym","ausgeh"),ids),[]);
});
