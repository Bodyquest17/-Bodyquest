import {test} from "node:test";
import assert from "node:assert/strict";
import {exampleMacroGoals,netNutrition,nutrientBalance,nutritionStorageKey,parseMacroGoals,parseNutritionNumber,parseSupplements,supplementNutrition} from "../lib/health-macros.mjs";

test("supplement packaging values scale by grams or servings without guessing unknown nutrients",()=>{
  const label={kcal:"360",protein:"80",carbs:"5,5",fat:"1"};
  assert.deepEqual(supplementNutrition("grams","25",label),{kcal:90,protein:20,carbs:1.4,fat:0.3});
  assert.deepEqual(supplementNutrition("portions","1,5",label),{kcal:540,protein:120,carbs:8.3,fat:1.5});
  assert.equal(supplementNutrition("grams","25",{...label,protein:""}),null);
  assert.equal(supplementNutrition("grams","25",{...label,protein:"101"}),null);
  assert.equal(supplementNutrition("portions","0",label),null);
  assert.equal(parseNutritionNumber("1e4",10000),null);
});
test("daily totals include meals and supplements and distinguish remaining, overshoot, reached and no target",()=>{
  const total=netNutrition([{kcal:509.5,protein:23.5,carbs:25.8,fat:34.5}],[{kcal:90,protein:20,carbs:1.4,fat:0.3}]);
  assert.deepEqual(total,{kcal:599.5,protein:43.5,carbs:27.2,fat:34.8});
  assert.deepEqual(nutrientBalance(total.protein,100),{kind:"left",grams:56.5});
  assert.deepEqual(nutrientBalance(total.fat,30),{kind:"over",grams:4.8});
  assert.deepEqual(nutrientBalance(total.carbs,27.2),{kind:"met",grams:0});
  assert.equal(nutrientBalance(total.kcal,0),null);
  assert.equal(nutrientBalance(total.kcal,undefined),null);
});
test("an opt-in example stays unavailable without a valid adult profile and target",()=>{
  assert.equal(exampleMacroGoals(2000,17),null);
  assert.equal(exampleMacroGoals(0,29),null);
  assert.equal(exampleMacroGoals(2000,NaN),null);
  assert.deepEqual(exampleMacroGoals(2000,29),{protein:100,carbs:250,fat:66.7});
  assert.deepEqual(parseMacroGoals({protein:120.49,carbs:"170",fat:-1}),{protein:120.5});
});
test("new local supplement storage is scoped by owner and date, and ignores duplicate/corrupt items",()=>{
  const day="2026-12-06";
  assert.notEqual(nutritionStorageKey("a","supplements",day),nutritionStorageKey("b","supplements",day));
  assert.notEqual(nutritionStorageKey("a","supplements",day),nutritionStorageKey("a","supplements","2026-12-05"));
  assert.equal(nutritionStorageKey("","supplements",day),null);
  const valid={id:"test-1",name:"Fixture Whey",mode:"grams",amount:25,kcal:90,protein:20,carbs:1.4,fat:0.3};
  assert.deepEqual(parseSupplements([null,valid,valid,{...valid,id:"bad",fat:-5}]),[valid]);
});
