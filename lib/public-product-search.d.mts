import type {NutritionValues} from "./health-macros.mjs";
import type {DrinkChoice} from "./healthDrinks.mjs";
export type ProductScope="drinks"|"supplements";
export type LabelExtras=Partial<Record<"sugar"|"saturated"|"salt"|"fiber",number>>;
export type PublicProduct={code:string;title:string;link:string;basis:"per100g"|"per100ml"|null;partial:Partial<NutritionValues>;extra:LabelExtras;drink:(DrinkChoice&{extra:LabelExtras})|null};
export const publicProductPageSize:number;
export const publicProductMaxPage:number;
export function publicProductSearchUrl(scope:ProductScope,raw:unknown,page?:number):string|null;
export function parsePublicProductResults(payload:unknown,scope:ProductScope):{products:PublicProduct[];more:boolean};
