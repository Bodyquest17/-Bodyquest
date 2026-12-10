import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { mealIdeas } from "../lib/healthMealIdeas.mjs";
import { getMealImage } from "../lib/healthMealImages.mjs";

test("distinct, optimized recipe-specific assets across all four meal categories", async () => {
  const visual = mealIdeas.filter(meal => getMealImage(meal.id));
  assert.ok(visual.length >= 4);
  assert.deepEqual([...new Set(visual.map(meal => meal.category))].sort(), ["breakfast", "dinner", "lunch", "snack"]);
  const ids = new Set();
  for (const meal of visual) {
    const { src, alt, width, height } = getMealImage(meal.id);
    assert.equal(src, `/meal-ideas/${meal.id}-v1.webp`);
    assert.equal(width / height, 4 / 3);
    assert.match(alt, /[A-Za-z]{4}/);
    assert.equal(ids.has(src), false);
    ids.add(src);
    const file = await readFile(new URL(`../public${src}`, import.meta.url));
    assert.equal(file.subarray(0, 4).toString(), "RIFF");
    assert.equal(file.subarray(8, 12).toString(), "WEBP");
    assert.ok(file.length <= 110 * 1024, `Asset exceeds recipe image budget: ${meal.id}`);
  }
  const staticAssets = await readdir(new URL("../public/meal-ideas/", import.meta.url));
  assert.deepEqual(staticAssets.sort(), [...ids].map(src => src.split("/").at(-1)).sort());
});

test("unknown IDs never create a path or match inherited object properties", () => {
  for (const id of ["", "not-an-existing-recipe", "../etc", "__proto__", "constructor"]) {
    assert.equal(getMealImage(id), null);
  }
});
