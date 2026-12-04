import test from "node:test";
import assert from "node:assert/strict";
import { formatRest, remainingRest, restPresets } from "../lib/restTimer.mjs";

test("rest presets are short but flexible and extend to two minutes", () => {
  assert.deepEqual(restPresets, [30, 60, 90, 120]);
});
test("remaining time follows the clock even after a throttled interval", () => {
  assert.equal(remainingRest(31_000, 15_000), 16_000);
  assert.equal(remainingRest(31_000, 32_000), 0);
});
test("the display rounds partial seconds up and never flashes negative time", () => {
  assert.equal(formatRest(60_000), "1:00");
  assert.equal(formatRest(59_020), "1:00");
  assert.equal(formatRest(58_950), "0:59");
  assert.equal(formatRest(1), "0:01");
  assert.equal(formatRest(-1), "0:00");
});
