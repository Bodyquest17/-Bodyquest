import type {MicroAmounts} from "./supplement-micros.mjs";
export type DiaryMealType = "Frühstück" | "Mittagessen" | "Abendessen" | "Snacks";
export type DiaryMealDraft = {name:string; type:DiaryMealType; amount:string; kcal:number; protein:number; carbs:number; fat:number; foodMicroParts?:MicroAmounts[]};
export type DiaryMeal = DiaryMealDraft & {id:string; ownerId?:string};
export function recentMeals(days:unknown[],ownerId:string):DiaryMeal[];
export function recentMealGrams(amount:unknown):number|null;
export function scaleRecentMeal(meal:DiaryMeal,entered:string):DiaryMealDraft|null;
