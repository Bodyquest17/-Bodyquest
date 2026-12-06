import type {NutritionSupplement} from "./health-macros.mjs";
export type RecentSupplementSlot={date:string;key:string};
export type RecentSupplementPortion={date:string;entry:NutritionSupplement;key:string};
export function recentSupplementSlots(owner:string,date:string):RecentSupplementSlot[];
export function recentSupplementPortions(days:unknown):RecentSupplementPortion[];
