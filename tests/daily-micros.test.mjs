import test from "node:test";
import assert from "node:assert/strict";
import {adultMicroReference,foodMicrosForPortion,dailyMicroBalance,microGoalStorageKey,parseMicroGoals,mealMicrosFingerprint} from "../lib/daily-micros.mjs";
import {scaleRecentMeal} from "../lib/healthRecentMeals.mjs";
const tofu={kcal:46,protein:4.57,carbs:0,fat:2.9,source:{kind:"reference"},details:[0.6,0,0.45,210,21,64,.64,.47,null]};
const microFood=foodMicrosForPortion(tofu,150);
test("maps only BLS micronutrients with their correct units and retains known zero vs unknown",()=>{
  assert.deepEqual(microFood,{potassium:315,calcium:31.5,magnesium:96,iron:.96,zinc:.705});
  assert.equal(foodMicrosForPortion({...tofu,details:[0,0,0,0,0,0,0,0,0]},150).c,0);
  assert.deepEqual(foodMicrosForPortion({...tofu,source:{kind:"label"}},150),{});
  assert.deepEqual(foodMicrosForPortion(tofu,0),{});
});
test("daily comparison keeps sources, partial coverage and missing numeric differences separate",()=>{
  const report=dailyMicroBalance({meals:[{foodMicroParts:[microFood,{}]},{}],supplements:[{micros:{magnesium:60,c:80,d:10}}],drinks:[{}],goals:{magnesium:300},showReference:true});
  const get=id=>report.find(r=>r.id===id);
  assert.equal(adultMicroReference.magnesium,375);
  assert.deepEqual([get("magnesium").food,get("magnesium").supplement,get("magnesium").total,get("magnesium").goal,
    get("magnesium").delta,get("magnesium").covered,get("magnesium").recorded,get("magnesium").targetKind],[96,60,156,300,144,2,5,"personal"]);
  assert.deepEqual([get("c").food,get("c").total,get("c").delta,get("c").covered],[null,80,0,1]);
  assert.equal(get("d").delta,-5);
  assert.equal(get("iodine").total,null);
  assert.equal(get("iodine").delta,null);
  assert.ok(!get("taurine"));
  const zeros=dailyMicroBalance({meals:[],drinks:[{micros:{magnesium:0}}],supplements:[],goals:{},showReference:false});
  assert.deepEqual(zeros.find(r=>r.id==="magnesium").total,0);
  assert.equal(zeros.find(r=>r.id==="magnesium").goal,null);
});
test("only account-local goals and unchanged sealed meal values carry into the comparison",()=>{
  assert.equal(microGoalStorageKey("account1"),"bodyquest-micro-goals:v1:account1");
  assert.equal(microGoalStorageKey("../../account2"),null);
  assert.deepEqual(parseMicroGoals({magnesium:300,e:0,iron:"50",k:1e6,taurine:100}),{magnesium:300});
  const meal={id:"meal-1",type:"Mittagessen",name:"Seidentofu",amount:"150 g",kcal:69,protein:6.9,carbs:0,fat:4.4,foodMicroParts:[microFood,{}]};
  assert.notEqual(mealMicrosFingerprint(meal),mealMicrosFingerprint({...meal,amount:"200 g"}));
  assert.equal(scaleRecentMeal(meal,"75").foodMicroParts[0].magnesium,48);
  assert.deepEqual(scaleRecentMeal(meal,"75").foodMicroParts[1],{});
});
test("confirmed label micro amounts override rather than double-count, and unknown or incompatible values stay absent",async()=>{
  const {mergePortionMicroLabel,parsePortionMicroLabel}=await import("../lib/daily-micros.mjs");
  const {parseDrinkEntries,recentDrinkPortions}=await import("../lib/healthDrinks.mjs");
  const fields={magnesium:"100,5",b12:"0.375",iodine:"",taurine:"800",sodium:"0"};
  assert.deepEqual(parsePortionMicroLabel(fields),{magnesium:100.5,b12:.375,sodium:0});
  assert.equal(parsePortionMicroLabel({magnesium:"<3"}),null);
  assert.equal(parsePortionMicroLabel({magnesium:"-1"}),null);
  assert.equal(parsePortionMicroLabel({magnesium:"25 %"}),null);
  const merged=mergePortionMicroLabel([microFood],fields);
  assert.deepEqual(merged,[{...microFood,magnesium:100.5,b12:.375,sodium:0}]);
  assert.deepEqual(mergePortionMicroLabel([microFood,{}],fields),[microFood,{}]);
  const drink={id:"drink",name:"Mineralwasser",ml:250,nutrition:null,micros:{magnesium:20,b12:.25,c:null,taurine:10}};
  const drinks=parseDrinkEntries([drink]);
  assert.deepEqual(drinks[0].micros,{magnesium:20,b12:.25});
  assert.deepEqual(recentDrinkPortions([drinks])[0].micros,drinks[0].micros);
  const args={meals:[{foodMicroParts:merged}],drinks,supplements:[],goals:{magnesium:300},showReference:false};
  const rows=dailyMicroBalance(args);
  assert.equal(rows.find(r=>r.id==="magnesium").delta,179.5);
  assert.equal(rows.find(r=>r.id==="b12").total,.625);
  assert.equal(rows.find(r=>r.id==="c").total,null);
});
test("an explicit per-100 label converts once with the measured basis and never treats missing amounts as zero",async()=>{
  const {portionMicroLabel,mergePortionMicroLabel}=await import("../lib/daily-micros.mjs");
  const values={magnesium:"8,5",zinc:"",iron:"0",b12:"0.001"};
  assert.deepEqual(portionMicroLabel(values,"per100",300),{magnesium:25.5,iron:0,b12:.003});
  assert.deepEqual(portionMicroLabel(values,"per100",1),{magnesium:.085,iron:0,b12:.00001});
  assert.deepEqual(portionMicroLabel(values,"portion",null),{magnesium:8.5,iron:0,b12:.001});
  for(const qty of [null,NaN,0,-1,Infinity,60001])assert.equal(portionMicroLabel(values,"per100",qty),null);
  assert.equal(portionMicroLabel({magnesium:"99999"},"per100",60000),null);
  assert.equal(portionMicroLabel({magnesium:"≤8"},"per100",250),null);
  assert.deepEqual(mergePortionMicroLabel([{magnesium:96,zinc:.7}],{magnesium:"8,5"},"per100",300),[{magnesium:25.5,zinc:.7}]);
});
