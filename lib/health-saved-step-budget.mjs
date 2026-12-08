import {activityBudget,activityTargetKey} from "./health-activity-targets.mjs";

export function savedStepsKey(owner,day){
  return activityTargetKey(owner,day)?.replace("bodyquest-activity-target:v1:","bodyquest-saved-steps:v1:")??null;
}
export function stepBudgetChoiceKey(owner){
  return typeof owner==="string"&&/^[a-zA-Z0-9_-]{1,128}$/.test(owner)?`bodyquest-step-budget-choice:v1:${owner}`:null;
}
export function readOwnSavedSteps(raw,owner,day){
  if(!savedStepsKey(owner,day)||!raw||typeof raw!=="object"||Array.isArray(raw))return null;
  if(raw.owner!==owner||raw.day!==day||!Number.isSafeInteger(raw.count)||raw.count<0||raw.count>200_000)return null;
  return {owner,day,count:raw.count};
}
export function readStepBudgetChoice(raw,owner){
  return stepBudgetChoiceKey(owner)!==null&&raw?.owner===owner&&raw.enabled===true&&raw.baselineExcludesSteps===true&&Number.isFinite(raw.confirmedBaseline)&&raw.confirmedBaseline>0;
}
// New mode is opt-in. The legacy budget is untouched until explicitly selected.
export function budgetFromOwnSavedSteps({owner,day,baseline,steps,choice,manual,workouts}){
  const count=readOwnSavedSteps(steps,owner,day)?.count??null;
  const before=activityBudget(baseline, count??0, false, manual, workouts);
  const optedIn=readStepBudgetChoice(choice,owner)&&choice.confirmedBaseline===baseline;
  const estimate=count!==null&&before.overlap!==null?Math.max(0,count-before.overlap)*4/100:0;
  if(!optedIn||count===null||before.overlap===null||before.source==="manual"||before.budget<=0)
    return {...before,stepEstimate:estimate};
  const budget=Math.round((before.budget+estimate)*100)/100;
  const delta=Math.round((before.delta+estimate)*100)/100;
  return {...before,budget,delta,stepEstimate:estimate,stepApplied:true,source:before.workoutApplied?"steps+workouts":"steps"};
}
