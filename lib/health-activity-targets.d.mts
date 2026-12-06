export type ActivityTarget={adjustment:number;reflow:boolean};
export function activityTargetKey(owner:unknown,day:unknown):string|null;
export function readActivityTarget(raw:unknown):ActivityTarget|null;
export function parseActivityAdjustment(text:unknown):number|null;
export function activityBudget(baseline:number,count:number,creditSteps:boolean,raw:unknown):{budget:number;macroBase:number;stepEstimate:number;delta:number;source:"manual"|"steps"|"none";invalidManual:boolean};
export type DailyMacroTarget=Partial<Record<"protein"|"carbs"|"fat",number>>;
export function dailyMacroTargetKey(owner:unknown,day:unknown):string|null;
export function readDailyMacroTarget(raw:unknown):DailyMacroTarget;
