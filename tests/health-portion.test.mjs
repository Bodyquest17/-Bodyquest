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

test("individual reference nutrients scale with edible grams without inventing missing values",async()=>{
  const {scaleFoodReferenceValue}=await import("../lib/healthPortion.mjs");
  assert.equal(scaleFoodReferenceValue(64,150),96);
  assert.equal(scaleFoodReferenceValue(64,75.5),48.32);
  assert.equal(scaleFoodReferenceValue(0,200),0);
  assert.equal(scaleFoodReferenceValue(0.0001,1),0.0000010000000000000002);
  for(const amount of [undefined,0,5001,Number.NaN,Number.POSITIVE_INFINITY])
    assert.equal(scaleFoodReferenceValue(64,amount),null);
  for(const missing of [null,undefined,-1,Number.NaN,Number.POSITIVE_INFINITY])
    assert.equal(scaleFoodReferenceValue(missing,150),null);
});
