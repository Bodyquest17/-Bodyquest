import type {Food} from "./healthFoodCatalog.mjs";
import type {NutritionValues} from "./health-macros.mjs";
import type {DrinkChoice} from "./healthDrinks.mjs";
export type ProductScope="drinks"|"supplements"|"foods";
export type LabelExtras=Partial<Record<"sugar"|"saturated"|"salt"|"fiber",number>>;
export type LabelModifiers=Partial<Record<keyof NutritionValues|keyof LabelExtras,"<"|"≤"|">"|"≥"|"≈"|"?">>;
export type PublicProduct={food:Food|null;code:string;title:string;link:string;basis:"per100g"|"per100ml"|null;partial:Partial<NutritionValues>;extra:LabelExtras;modifiers:LabelModifiers;volumeConflict:boolean;marketUnverified?:true;sourceLabel?:string;drink:(DrinkChoice&{extra:LabelExtras})|null};
export const publicProductPageSize:number;
export const publicProductMaxPage:number;
export function publicProductSearchUrl(scope:ProductScope,raw:unknown,page?:number):string|null;
export function parsePublicProductResults(payload:unknown,scope:ProductScope):{products:PublicProduct[];more:boolean};
export function normalizeProductBarcode(raw:unknown):string|null;
export function publicProductBarcodeUrl(raw:unknown):string|null;
export function parsePublicBarcodeProduct(raw:unknown,requested:unknown,scope?:"drinks"|"foods"):{products:PublicProduct[];more:false};

export function findVerifiedBarcodeProduct(scope:ProductScope,raw:unknown):PublicProduct|null;
export function barcodeFallbackQuery(scope:ProductScope,raw:unknown):string|null;
export function verifiedNameProductResults(scope:ProductScope,raw:unknown,online?:PublicProduct[],page?:number):PublicProduct[];
