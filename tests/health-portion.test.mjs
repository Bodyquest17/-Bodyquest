import test from "node:test";
import assert from "node:assert/strict";
import { computeHealthPortion } from "../lib/healthPortion.mjs";
const food = { kcal: 63, protein: 11, carbs: 4, fat: 0.2 };

test("scales all four values for decimal commas and decimal points", () => {
  const expected = { grams: 150.5, kcal: 94.8, protein: 16.6, carbs: 6, fat: 0.3 };
  assert.deepEqual(computeHealthPortion(food, "150,5"), expected);
  assert.deepEqual(computeHealthPortion(food, "150.5"), expected);
});

test("rejects incomplete or invalid values without showing zero calories", () => {
  for (const invalid of ["", "0", "0,5", "5001", "-25", "100,5.6", "Infinity", "0xFF", "2e2"])
    assert.equal(computeHealthPortion(food, invalid), null);
  assert.equal(computeHealthPortion(null, "100"), null);
  assert.equal(computeHealthPortion({...food, protein: null}, "100"), null);
  assert.equal(computeHealthPortion({...food, protein: 0}, "100").protein, 0);
});
