import type { Readiness } from "./adaptiveQuests.mjs";
import type { WeekSlot } from "./weeklyQuestPlan.mjs";
export type FeaturedQuest={id:string;start:string;end:string;title:string;detail:string;level:number;target:number;training:boolean;family:"strength"|"endurance"|"sport"|"food"|"recovery"|"routine";days:number[];offset:number};
export function getFeaturedWeeklyQuest(profile:{goal_primary?:string|null;limitations?:string|null;level?:number|null},week:WeekSlot[]|undefined,today:string):FeaturedQuest|null;
export function sanitizeFeaturedQuestProgress(value:unknown,quest:FeaturedQuest|null,today:string):string[];
export function mayCheckFeaturedQuest(quest:FeaturedQuest|null,readiness?:Readiness):boolean;
export type WeeklyQuestOption={id:"main"|"prep"|"rest";label:string;title:string;detail:string};
export function weeklyQuestOptions(quest:FeaturedQuest|null,week:WeekSlot[]|undefined,readiness?:Readiness):WeeklyQuestOption[];
export function weeklyQuestDates(quest:FeaturedQuest|null):string[];
