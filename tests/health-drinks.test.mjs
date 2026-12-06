import test from "node:test";
import assert from "node:assert/strict";
import {computeDrinkNutrition,drinkStorageKey,parseDrinkEntries,searchDiaryDrinks,parseDrinkVolume} from "../lib/healthDrinks.mjs";
import {netNutrition} from "../lib/health-macros.mjs";

test("verified ml-based labels calculate automatically; generic per-100g references require measured grams",()=>{
  const cola=searchDiaryDrinks("coca cola original")[0];
  assert.equal(cola.basis,"per100ml");
  assert.deepEqual(computeDrinkNutrition(cola.basis,"250","",cola),{kcal:105,protein:0,carbs:26.5,fat:0});
  assert.equal(searchDiaryDrinks("cola zero")[0].kcal,0.2);
  const oat=searchDiaryDrinks("Hafermilch")[0];
  assert.equal(oat.basis,"per100g");
  assert.equal(computeDrinkNutrition(oat.basis,"250","",oat),null);
  assert.deepEqual(computeDrinkNutrition(oat.basis,"250","200",oat),{kcal:58,protein:1.48,carbs:8,fat:2.02});
  assert.equal(searchDiaryDrinks("Trinkwasser")[0].basis,"water");
});
test("manual drink labels validate units and explicit zero; volume-only has no implied zero nutrition",()=>{
  assert.equal(computeDrinkNutrition("per100ml","100","",{kcal:"42",protein:"0",carbs:"10,6",fat:""}),null);
  const values=computeDrinkNutrition("per100ml","250,5","",{kcal:"42",protein:"0",carbs:"10,6",fat:"0"});
  assert.deepEqual(values,{kcal:105.21,protein:0,carbs:26.55,fat:0});
  assert.equal(parseDrinkVolume("5001"),null);
  assert.equal(parseDrinkVolume("0"),null);
  assert.equal(parseDrinkVolume("NaN"),null);
  const entries=parseDrinkEntries([{id:"a",ml:200,name:" Eigenes Getränk ",nutrition:values},{id:"b",ml:50,name:"Unbekannt",nutrition:null},{id:"b",ml:45,name:"Duplikat"},{id:"c",ml:0,name:"Ungültig"}]);
  assert.equal(entries.length,2);
  assert.equal(entries[0].name,"Eigenes Getränk");
  assert.equal(entries[1].nutrition,null);
  assert.equal(entries.reduce((sum,row)=>sum+row.ml,0),250);
  assert.deepEqual(netNutrition(entries.flatMap(row=>row.nutrition?[row.nutrition]:[]),[]),{kcal:105.2,protein:0,carbs:26.6,fat:0});
});
test("storage keys isolate account and local diary date",()=>{
  assert.equal(drinkStorageKey("user1","2026-02-29"),null);
  assert.equal(drinkStorageKey("user1","2024-02-29"),"bodyquest-drinks:v1:user1:2024-02-29");
  assert.notEqual(drinkStorageKey("user1","2026-12-01"),drinkStorageKey("user2","2026-12-01"));
  assert.notEqual(drinkStorageKey("user1","2026-12-01"),drinkStorageKey("user1","2026-12-02"));
});
