import type { BasicFood } from "./healthFoodCatalog.mjs";
export type QuickMealRow={food:BasicFood;grams:string};
export type QuickMealTotals={grams:number;kcal:number;protein:number;carbs:number;fat:number};
export const quickMealExamples:{label:string;input:string}[];
export function normalizeMealText(value:unknown):string;
export function findQuickMealTemplates(value:string):{label:string;input:string}[];
export function suggestQuickMeal(value:string):{rows:QuickMealRow[];portions:number;unmatched:boolean};
export function matchPhotoMeal(ingredients:unknown):{rows:QuickMealRow[];unmatched:string[]};
export function totalQuickMeal(rows:QuickMealRow[]):QuickMealTotals|null;
