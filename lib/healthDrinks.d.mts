import type {NutritionValues} from "./health-macros.mjs";
export type DrinkBasis="water"|"per100g"|"per100ml";
export type DrinkEntry={id:string;name:string;ml:number;nutrition:NutritionValues|null};
export const drinkLimit:number;
export function drinkStorageKey(owner:unknown,date:unknown):string|null;
export function parseDrinkVolume(raw:unknown):number|null;
export function computeDrinkNutrition(basis:DrinkBasis,milliliters:string,grams:string,label?: Partial<Record<keyof NutritionValues,number|string>>):NutritionValues|null;
export function parseDrinkEntries(raw:unknown):DrinkEntry[];

export function searchDiaryDrinks(query:unknown): (import("./healthFoodCatalog.mjs").Food & {basis:DrinkBasis})[];
