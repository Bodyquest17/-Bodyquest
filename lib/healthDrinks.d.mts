import type {MicroAmounts} from "./supplement-micros.mjs";
import type {Food} from "./healthFoodCatalog.mjs";
import type {NutritionValues} from "./health-macros.mjs";
export type DrinkBasis="water"|"per100g"|"per100ml";
export type DrinkExtraKey="sugar"|"saturated"|"salt"|"fiber";
export type DrinkChoice=Food & {basis:DrinkBasis;extra?:Partial<Record<DrinkExtraKey,number>>;upper?:(keyof NutritionValues|DrinkExtraKey)[];brand?:string;group?:string};
export type DrinkEntry={id:string;name:string;ml:number;nutrition:NutritionValues|null;upper?:(keyof NutritionValues)[];sourceCode?:string;micros?:MicroAmounts};
export const drinkLimit:number;
export function drinkStorageKey(owner:unknown,date:unknown):string|null;
export function parseDrinkVolume(raw:unknown):number|null;
export function computeDrinkNutrition(basis:DrinkBasis,milliliters:string,grams:string,label?: Partial<Record<keyof NutritionValues,number|string>> & {upper?:(keyof NutritionValues|DrinkExtraKey)[]}):NutritionValues|null;
export function parseDrinkEntries(raw:unknown):DrinkEntry[];

export function searchDiaryDrinks(query:unknown,options?:{brand?:string;group?:string}): DrinkChoice[];

export const brandedDrinkCount:number;
export const drinkBrands:readonly string[];
export const drinkGroups:readonly string[];

export const drinkGroupNames:Readonly<Record<string,string>>;
export type RecentDrinkPortion=DrinkEntry&{recencyKey:string};
export function recentDrinkStorageKeys(owner:unknown,date:unknown):string[];
export function recentDrinkPortions(days:unknown):RecentDrinkPortion[];
