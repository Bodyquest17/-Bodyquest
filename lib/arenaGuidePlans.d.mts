export type GuidePlanCategory = "mobility"|"cardio"|"regeneration";
export type GuidePlan = {id:string;label:string;level:string;gear:string;steps:{slug:string;seconds:number}[]};
export const guidePlanGroups:Record<GuidePlanCategory,GuidePlan[]>;
export const cardioPhases:readonly string[];
export function guidePlanMinutes(plan:GuidePlan):number;
