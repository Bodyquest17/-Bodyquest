import test from "node:test";
import assert from "node:assert/strict";
import { findBasicFoods, basicFoods, foodCategories, parseFoodProducts } from "../lib/healthFoodCatalog.mjs";

test("preserves all 42 existing entries with explicit categories", () => {
  assert.equal(basicFoods.length,42);
  assert.equal(new Set(basicFoods.map(food=>food.name)).size,42);
  for (const group of Object.keys(foodCategories)) assert.ok(findBasicFoods(group,"").length>0,group);
});
test("local search filters across a category and handles German alternate spellings", () => {
  assert.equal(findBasicFoods("meat","haehnchen")[0].name,"Hähnchenbrust, gegart");
  assert.equal(findBasicFoods("all","hahnchen")[0].name,"Hähnchenbrust, gegart");
  assert.ok(findBasicFoods("legumes","bohnen").every(x=>x.category==="legumes"));
  assert.deepEqual(findBasicFoods("veg","Hähnchen"),[]);
  assert.equal(findBasicFoods("grain","reis gekocht")[0].name,"Reis, gekocht");
});
test("packaged foods require four real values and may contain a genuine zero", () => {
  const full={product_name:"Fixture 1",brands:"Fixture",nutriments:{"energy-kcal_100g":0,proteins_100g:0,carbohydrates_100g:"0",fat_100g:0}};
  const missing={product_name:"Fixture 2",nutriments:{"energy-kcal_100g":50,carbohydrates_100g:5,fat_100g:0}};
  assert.deepEqual(parseFoodProducts([full,missing,full]),[{name:"Fixture 1 · Fixture",kcal:0,protein:0,carbs:0,fat:0}]);
});
