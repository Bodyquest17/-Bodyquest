import test from "node:test";
import assert from "node:assert/strict";
import {recentMeals,recentMealGrams,scaleRecentMeal} from "../lib/healthRecentMeals.mjs";
const meal=(id,name,ownerId="a",amount="ca. 250 g")=>({id,name,ownerId,amount,type:"Mittagessen",kcal:500,protein:24,carbs:50,fat:12});

test("recent meals are newest first, deduplicated and never cross accounts or include unowned entries",()=>{
  const legacy={...meal("legacy","Nicht sichtbar"),ownerId:undefined};
  const days=[[meal("early","Falafel"),meal("others","Geheim","b"),meal("new","Lachs Toast"),legacy],
    [{...meal("broken","Kaputt"),kcal:null},meal("dupe","  lachs  toast  "),meal("old","Bowl"),meal("rice","Reis"),meal("extra","Wrap")]];
  assert.deepEqual(recentMeals(days,"a").map(m=>m.id),["new","early","extra","rice"]);
  assert.deepEqual(recentMeals(days,"b").map(m=>m.id),["others"]);
  assert.deepEqual(recentMeals(days,""),[]);
});
test("grams scale previous nutrition instead of reinterpreting the name",()=>{
  const food=meal("a","Lachs Toast");
  assert.deepEqual(scaleRecentMeal(food,"125"),{name:food.name,type:food.type,amount:"ca. 125 g",kcal:250,protein:12,carbs:25,fat:6});
  assert.equal(scaleRecentMeal(food,"125,5").kcal,251);
  assert.equal(recentMealGrams("ca. 1.250,5 g"),1250.5);
  for(const s of ["","0","-1","1e3","200 kg","60001"]) assert.equal(scaleRecentMeal(food,s),null,s);
});
test("free text portions are copied or scaled without inventing gram weights",()=>{
  const food=meal("a","Suppe","a","1 Schale");
  assert.equal(recentMealGrams(food.amount),null);
  assert.equal(scaleRecentMeal(food,"1").amount,"1 Schale");
  assert.equal(scaleRecentMeal(food,"0,5").amount,"0,5 × (1 Schale)");
  assert.equal(scaleRecentMeal(food,"2").kcal,1000);
  assert.equal(scaleRecentMeal(food,"250"),null);
});
