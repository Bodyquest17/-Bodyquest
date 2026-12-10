import test from "node:test";
import assert from "node:assert/strict";
import {findQuickMealTemplates,matchPhotoMeal,suggestQuickMeal,totalQuickMeal} from "../lib/healthQuickMeal.mjs";

const names = rows => Object.fromEntries(rows.map(row=>[row.food.name,Number(row.grams)]));
test("two salmon toast sandwiches detect separate sliced cheese and cream cheese",()=>{
  for(const text of ["Lachs Toast Sandwich mit Käse und frisch käse zwei Stück","2 Lachs-Toast-Sandwiches mit Käse und Frischkäse"]){
    const meal=suggestQuickMeal(text);
    assert.deepEqual(names(meal.rows),{"Lachs, geräuchert":80,"Toastbrot":100,"Gouda in Scheiben":40,"Frischkäse natur":30});
    assert.equal(meal.portions,2);
    assert.equal(meal.unmatched,false);
    const total=totalQuickMeal(meal.rows);
    assert.equal(total.grams,250);
    assert.ok(total.kcal>0 && total.protein>0);
  }
});
test("explicit grams and slices override default portions; unrecognized ingredients are shown as missing",()=>{
  const meal=suggestQuickMeal("2 Sandwiches mit 60 g Lachs, 3 Scheiben Toast und Xyzsosse");
  assert.deepEqual(names(meal.rows),{"Lachs, geräuchert":60,"Toastbrot":75});
  assert.equal(meal.unmatched,true);
  assert.deepEqual(suggestQuickMeal("unbekanntes Gericht").rows,[]);
});
test("summing uses the editable amounts, rejects invalid ones and requires at least one known ingredient",()=>{
  const {rows}=suggestQuickMeal("Hähnchenbrust mit Reis und Brokkoli");
  assert.equal(rows.length,3);
  assert.equal(totalQuickMeal(rows).grams,400);
  const updated=rows.map((row,i)=>i===0?{...row,grams:"150,5"}:row);
  assert.equal(totalQuickMeal(updated).grams,420.5);
  assert.equal(totalQuickMeal([{...rows[0],grams:"-5"}]),null);
  assert.equal(totalQuickMeal([]),null);
});
test("photo estimates are matched onto catalog values; unfamiliar entries aren't guessed or saved",()=>{
  const photo=matchPhotoMeal([{name:"Räucherlachs",grams:45},{name:"Toastbrot",grams:30},
    {name:"Frischkäse natur",grams:15},{name:"Unbekannte Sauce",grams:29}]);
  assert.deepEqual(names(photo.rows),{"Lachs, geräuchert":45,Toastbrot:30,"Frischkäse natur":15});
  assert.deepEqual(photo.unmatched,["Unbekannte Sauce"]);
});
test("typing a meal fragment shows relevant presets without guessing unknown or explicit ingredient lists",()=>{
  assert.equal(findQuickMealTemplates("Lachs To")[0].label,"Lachs-Sandwich");
  assert.equal(suggestQuickMeal(findQuickMealTemplates("zwei Lachs To")[0].input).portions,2);
  assert.equal(suggestQuickMeal(findQuickMealTemplates("1 Lachs To")[0].input).portions,1);
  assert.equal(totalQuickMeal(suggestQuickMeal(findQuickMealTemplates("3 Lachs Toast")[0].input).rows).grams,375);
  assert.equal(findQuickMealTemplates("Porri")[0].label,"Porridge mit Apfel");
  for (const raw of ["100 g Lachs","Lachs ohne Käse","Lachs mit Frischkäse","Lachs, Toast","nixbekannt","21 Lachs","0 Lachs","2 Eier","2.5 Lachs"]) {
    assert.deepEqual(findQuickMealTemplates(raw),[],raw);
  }
  for(const raw of ["Hummus Wr","Porridge","Kartoffeln Qu","Tofu Reis"]){
    const hit=findQuickMealTemplates(raw)[0];
    assert.ok(hit,raw);
    const parsed=suggestQuickMeal(hit.input);
    assert.ok(!parsed.unmatched&&parsed.rows.length>=3,hit.input);
  }
});
test("photo preparation stays explicit, and duplicate matches preserve the first portion for review",()=>{
  const result=matchPhotoMeal([{name:"Lachs",grams:125},{name:"gekochter Reis",grams:160},
    {name:"Reis, gekocht",grams:140},{name:"Joghurt",grams:35},{name:"gegarter Kabeljau",grams:90}]);
  assert.deepEqual(names(result.rows),{"Reis, gekocht":160,"Kabeljau, gegart":90});
  assert.deepEqual(result.pending,[{id:0,name:"Lachs",grams:"125"},{id:2,name:"Reis, gekocht",grams:"140"},{id:3,name:"Joghurt",grams:"35"}]);
  assert.equal(totalQuickMeal(result.rows).kcal,289);
  assert.equal(totalQuickMeal(result.rows.map(row=>row.food.name==="Reis, gekocht"?{...row,grams:"100"}:row)).kcal,211);
  assert.deepEqual(names(matchPhotoMeal([{name:"Reis, trocken",grams:100}]).rows),{"Reis, trocken":100});
});
