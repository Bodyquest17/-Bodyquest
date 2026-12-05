import type { Readiness } from "./adaptiveQuests.mjs";
import type { WeekSlot } from "./weeklyQuestPlan.mjs";
export type FeaturedQuest={id:string;start:string;end:string;title:string;detail:string;level:number;target:number;training:boolean;days:number[];offset:number};
export function getFeaturedWeeklyQuest(profile:{goal_primary?:string|null;limitations?:string|null;level?:number|null},week:WeekSlot[]|undefined,today:string):FeaturedQuest|null;
export function sanitizeFeaturedQuestProgress(value:unknown,quest:FeaturedQuest|null,today:string):string[];
export function mayCheckFeaturedQuest(quest:FeaturedQuest|null,readiness?:Readiness):boolean;
