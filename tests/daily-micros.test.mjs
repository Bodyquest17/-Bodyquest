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
