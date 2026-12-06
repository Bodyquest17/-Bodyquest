import type {WorkoutKind} from "./workout-activity.mjs";
type ArenaEnergyKind=WorkoutKind|"weightedSquatHinge"|"lightCore"|"moderateCalisthenics";
export function arenaEnergyRateLabel(kind:unknown):string|null;
type Exercise={slug:string;category:string};
export function workoutBlockEnergy(kind:unknown,age:number,weight:number,seconds:unknown):number|null;
export function arenaEnergyForecast(plan:unknown,age:number,weight:number):{low:number;high:number;label:string}|null;
export function arenaTimedBlockKind(exercise:Exercise):ArenaEnergyKind|null;
export function arenaTimedEnergy(exercises:readonly Exercise[],done:Record<string,number>,times:Record<string,number>,age:number,weight:number):{kcal:number|null;covered:number;total:number;overlong:boolean};
