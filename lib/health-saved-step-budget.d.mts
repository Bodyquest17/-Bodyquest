import type {activityBudget} from "./health-activity-targets.mjs";
export type OwnSteps={owner:string;day:string;count:number};
export type StepBudgetChoice={owner:string;enabled:true;baselineExcludesSteps:true;confirmedBaseline:number};
export function savedStepsKey(owner:unknown,day:unknown):string|null;
export function stepBudgetChoiceKey(owner:unknown):string|null;
export function readOwnSavedSteps(raw:unknown,owner:string,day:string):OwnSteps|null;
export function readStepBudgetChoice(raw:unknown,owner:string):raw is StepBudgetChoice;
export function budgetFromOwnSavedSteps(value:{owner:string;day:string;baseline:number;steps:unknown;choice:unknown;manual:unknown;workouts:unknown}):ReturnType<typeof activityBudget>;
