import {readWorkoutActivity} from "./workout-activity.mjs";
const validAdjustment = value => Number.isSafeInteger(value) && Math.abs(value) <= 2000;
export function activityTargetKey(owner, day) {
  return typeof owner === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(owner) &&
    typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)
    ? `bodyquest-activity-target:v1:${owner}:${day}` : null;
}
export function readActivityTarget(raw) {
  if (!raw || typeof raw !== "object" || !validAdjustment(raw.adjustment)) return null;
  return {adjustment:raw.adjustment, reflow:raw.reflow===true};
}
export function parseActivityAdjustment(text) {
  if (typeof text!=="string" || !/^[+-]?\d{1,4}$/.test(text.trim())) return null;
  const n=Number(text);
  return validAdjustment(n)?n: null;
}
export function activityBudget(baseline, count, creditSteps, raw, workoutRaw) {
  const {items,reflow}=readWorkoutActivity(workoutRaw);
  const workoutEstimate=items.reduce((sum,item)=>sum+item.kcal,0);
  const countedSteps=typeof count==="number"&&Number.isFinite(count)?Math.max(0,count):0;
  const overlapKnown=!items.some(item=>item.overlap===null);
  const overlap=overlapKnown?Math.min(countedSteps,items.reduce((sum,item)=>sum+item.overlap,0)):null;
  const stepEstimate=overlap===null?0:Math.round(Math.max(0,countedSteps-overlap-6000)*.04);
  const setting=readActivityTarget(raw);
  if (!Number.isFinite(baseline)||baseline<=0) return {budget:0,macroBase:0,stepEstimate,delta:0,source:"none",invalidManual:false,workoutEstimate,overlap,stepApplied:false,workoutApplied:false};
  const proposed=setting ? baseline+setting.adjustment : 0;
  const manual = Boolean(setting && proposed>=1000 && proposed<=6000);
  // A manual daily target still overrides estimates. Automatic components add only after removing overlap.
  const stepApplied=!manual&&creditSteps&&overlapKnown;
  const workoutApplied=!manual&&workoutEstimate>0;
  const source=manual?"manual":workoutApplied?(stepApplied?"steps+workouts":"workouts"):stepApplied?"steps":"none";
  const delta=manual ? setting.adjustment : (stepApplied?stepEstimate:0)+(workoutApplied?workoutEstimate:0);
  return {budget:baseline+delta,macroBase:(manual?setting.reflow:workoutApplied&&reflow)?baseline+delta:baseline,stepEstimate,delta,source,
    invalidManual:Boolean(setting&&!manual),workoutEstimate,overlap,stepApplied,workoutApplied};
}

export function dailyMacroTargetKey(owner, day) {
  const key=activityTargetKey(owner,day);
  return key?.replace("bodyquest-activity-target:v1:","bodyquest-day-macros:v1:")??null;
}
export function readDailyMacroTarget(raw) {
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return {};
  return Object.fromEntries(["protein","carbs","fat"].filter(key=>Object.hasOwn(raw,key)&&
    typeof raw[key]==="number"&&Number.isFinite(raw[key])&&raw[key]>=.1&&raw[key]<=1500
  ).map(key=>[key,Math.round(raw[key]*10)/10]));
}
