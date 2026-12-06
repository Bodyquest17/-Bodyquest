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
export function activityBudget(baseline, count, creditSteps, raw) {
  const stepEstimate = typeof count==="number"&&Number.isFinite(count)
    ? Math.round(Math.max(0,count-6000)*.04) : 0;
  const setting=readActivityTarget(raw);
  if (!Number.isFinite(baseline)||baseline<=0) return {budget:0,macroBase:0,stepEstimate,delta:0,source:"none",invalidManual:false};
  const proposed=setting ? baseline+setting.adjustment : 0;
  const manual = Boolean(setting && proposed>=1000 && proposed<=6000);
  // A manual daily value replaces the optional steps estimate, never adds to it.
  const source=manual?"manual":creditSteps?"steps":"none";
  const delta=manual ? setting.adjustment : creditSteps ? stepEstimate : 0;
  return {budget:baseline+delta,macroBase:manual&&setting.reflow?baseline+delta:baseline,stepEstimate,delta,source,invalidManual:Boolean(setting&&!manual)};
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
