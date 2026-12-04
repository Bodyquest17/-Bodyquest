import { test } from "node:test";
import assert from "node:assert/strict";
import { findBasicFoods, readFoodFavorites } from "../lib/healthFoodCatalog.mjs";

test("favorite storage accepts only distinct canonical catalog names", () => {
  assert.deepEqual(readFoodFavorites(JSON.stringify(["Skyr natur", "Skyr natur", "Banane", "Not in the catalog", 5, null, {}, "Reis, trocken", "Reis, gekocht"])),
    ["Skyr natur", "Banane", "Reis, trocken", "Reis, gekocht"]);
  for (const raw of [null, 0, "x", "{}", '"Banane"', " ".repeat(12001)]) {
    assert.deepEqual(readFoodFavorites(raw), []);
  }
});

test("featured foods are not automatically treated as personal favorites", () => {
  assert.equal(findBasicFoods("all", "")[0].name, "Skyr natur");
  assert.deepEqual(readFoodFavorites(null), []);
});
