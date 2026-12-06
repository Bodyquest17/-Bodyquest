import test from "node:test";
import assert from "node:assert/strict";
import {recentSupplementSlots,recentSupplementPortions} from "../lib/recent-supplements.mjs";
const cap={id:"current",name:"Athlete Stack · Men · 60 Kapseln",mode:"portions",portionUnit:"capsule",amount:2,kcal:0,carbs:0,protein:0,fat:0,macroUnknown:true,micros:{magnesium:60}};
const powder={id:"powder",name:"ESN IsoClear",mode:"grams",amount:15.125,kcal:60,carbs:2,protein:12,fat:0.04,macroUpper:["fat"]};

test("supplement recency has seven account-owned local calendar days ending at the chosen date",()=>{
  const keys=recentSupplementSlots("account-a","2026-03-30");
  assert.deepEqual(keys.map(x=>x.date),["2026-03-30","2026-03-29","2026-03-28","2026-03-27","2026-03-26","2026-03-25","2026-03-24"]);
  assert.ok(keys.every(x=>x.key.startsWith("bodyquest-food-supplements:v1:account-a:")));
  assert.deepEqual(recentSupplementSlots("account-a","2026-02-31"),[]);
  assert.deepEqual(recentSupplementSlots("../another","2026-03-30"),[]);
});

test("repeat retains the last valid exact quantity, declared vitamins and uncertainty and excludes stale days",()=>{
  const changed={...cap,id:"recent",amount:4,micros:{magnesium:120}};
  const creatine={...cap,id:"creatine",name:"Creapure",mode:"grams",portionUnit:undefined,amount:3.5,micros:undefined,creatineGrams:3};
  const items=recentSupplementPortions([
    {date:"2026-12-06",entries:[cap,changed,powder,creatine,{...powder,id:"wrong",amount:-1}]},
    {date:"2026-12-05",entries:[{...cap,id:"yesterday",name:cap.name.toLowerCase(),amount:1}]},
    ...Array.from({length:5},()=>null),
    {date:"2026-11-29",entries:[{...powder,id:"expired",name:"Expired"}]},
  ]);
  assert.deepEqual(items.map(c=>c.entry),[JSON.parse(JSON.stringify(creatine)),powder,changed]);
  assert.ok(items.every(c=>c.date==="2026-12-06"));
  assert.notEqual(recentSupplementPortions([{date:"2026-12-06",entries:[changed]}])[0].key,
    recentSupplementPortions([{date:"2026-12-06",entries:[{...changed,amount:5}]}])[0].key);
  assert.equal(recentSupplementPortions([{date:"2026-12-06",entries:Array.from({length:8},(_,i)=>({...powder,id:String(i),name:"Product "+i}))}]).length,5);
});
