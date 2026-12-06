import type {MacroKey,NutritionValues,PortionUnit} from "./health-macros.mjs";
import type {MicroAmounts} from "./supplement-micros.mjs";
export type CatalogSupplement = {
  id:string;brand:string;product:string;flavor:string;source:string;kind:"protein"|"creatine"|"micronutrients";
  family?:string;aliases?:string[];per100:NutritionValues|null;upper?:MacroKey[];
  dose?:{count:number;unit:PortionUnit|"g";values:MicroAmounts};
  serving?:number;scoop?:number;active?:{grams:number;powderGrams:number};
};
export type CatalogGroup = {id:string;title:string;matches:CatalogSupplement[];variants:CatalogSupplement[]};
export const supplementCatalog:CatalogSupplement[];
export const supplementCatalogDate:string;
export function searchSupplements(raw:unknown,options?:{brand?:string;kind?:CatalogSupplement["kind"]}):CatalogGroup[];
export function catalogSupplementName(item:CatalogSupplement):string;
export function catalogSupplementNutrition(item:CatalogSupplement|null,unit:"grams"|"scoops",rawAmount:string,rawScoop:string):
  {grams:number;macros:NutritionValues;active?:number;upper:MacroKey[];unknown:boolean}|null;

export function catalogSupplementDose(item:CatalogSupplement|null,rawAmount:string):{amount:number;micros:MicroAmounts;unit:PortionUnit|"g"}|null;
