import test from "node:test";
import assert from "node:assert/strict";
import {budgetFromOwnSavedSteps,savedStepsKey,stepBudgetChoiceKey,readOwnSavedSteps} from "../lib/health-saved-step-budget.mjs";
const owner="fixture-member",day="2026-12-08",baseline=2000;
const steps=(count)=>({owner,day,count});
const choice={owner,enabled:true,baselineExcludesSteps:true,confirmedBaseline:baseline};
const budget=(values={})=>budgetFromOwnSavedSteps({owner,day,choice,steps:steps(5000),baseline,...values});
test("owned saved step count accrues from 1, and a correction replaces the daily value",()=>{
  assert.equal(budget({steps:steps(1)}).budget,2000.04);
  assert.equal(budget().budget,2200);
  assert.equal(budget({steps:steps(4000)}).budget,2160);
  assert.equal(budget({steps:steps(0)}).budget,2000);
  assert.equal(budget().macroBase,2000);
});
test("first-step mode requires the owner's explicit baseline and avoids cross-day and cross-account credit",()=>{
  for(const partial of [{choice:null},{choice:{...choice,enabled:false}},{choice:{...choice,baselineExcludesSteps:false}},
    {steps:{...steps(5000),day:"2026-12-07"}},{steps:{...steps(5000),owner:"other"}},{choice:{...choice,owner:"other"}},
    {steps:{count:5000}}]) assert.equal(budget(partial).budget,2000);
  assert.notEqual(savedStepsKey(owner,day),savedStepsKey("other",day));
  assert.notEqual(savedStepsKey(owner,day),savedStepsKey(owner,"2026-12-07"));
  assert.equal(savedStepsKey("",day),null);
  assert.equal(stepBudgetChoiceKey("other/member"),null);
  assert.equal(readOwnSavedSteps(steps(200001),owner,day),null);
});
test("manual target overrides step rewards, unavailable baseline yields no budget",()=>{
  assert.equal(budget({manual:{adjustment:50,reflow:true}}).budget,2050);
  assert.equal(budget({baseline:0}).budget,0);
  assert.equal(budget({baseline:1800}).budget,1800);
});
test("documented workout overlap is subtracted; unknown overlap suspends step credit",()=>{
  const entry={id:"fixture-walk",kind:"strength",minutes:30,kcal:100,overlap:2000};
  assert.equal(budget({workouts:{items:[entry]}}).budget,2220);
  assert.equal(budget({workouts:{items:[{...entry,overlap:null}]}}).budget,2100);
  assert.equal(budget({workouts:{items:[{...entry,overlap:9000}]}}).budget,2100);
});
