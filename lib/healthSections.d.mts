export type HealthView = "health-overview"|"health-food"|"health-meals"|"health-calories"|"health-supplements"|"health-water"|"health-steps"|"health-sleep"|"health-notes"|"health-coach"|"health-lexicon";
export const healthGroups: {id:"overview"|"nutrition"|"daily"|"knowledge";label:string;hint:string;views:[HealthView,string][]}[];
export function resolveHealthView(hash:unknown): HealthView;
export function healthGroupFor(view:HealthView): typeof healthGroups[number];
