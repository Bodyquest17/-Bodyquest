type PlanSearchRow<T>={item:T;words:string};
export function makeArenaPlanSearchIndex<T>(items:readonly T[],searchFields:(item:T)=>readonly unknown[]):PlanSearchRow<T>[];
export function searchArenaPlans<T>(index:readonly PlanSearchRow<T>[],input:unknown):T[];
export function isArenaStarterPlan(plan:{level?:unknown}|null|undefined):boolean;
