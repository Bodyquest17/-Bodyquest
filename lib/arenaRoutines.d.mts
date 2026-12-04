export type ArenaRoutine = {id:string;label:string;tag:string;description:string;slugs:string[]};
export const arenaRoutines: ArenaRoutine[];
export function routineExercises<T extends {slug:string}>(routine:ArenaRoutine,catalog:T[]):T[];
export function mergeArenaExercises<T extends {slug:string}>(selected:T[],additions:T[]):T[];
