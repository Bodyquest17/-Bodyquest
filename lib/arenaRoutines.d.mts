export type RoutinePlace = "all"|"home"|"gym";
export type RoutineGoal = "all"|"full"|"upper"|"lower"|"core"|"cardio"|"easy";
export type RoutineEquipment = "all"|"none"|"dumbbells"|"machines"|"cable";
export type RoutineTime = "all"|"15"|"25"|"35";
export type ArenaRoutine = {
  id:string;label:string;description:string;slugs:string[];place:Exclude<RoutinePlace,"all">;
  goal:Exclude<RoutineGoal,"all">;level:string;minutes:[number,number];
  equipment:Exclude<RoutineEquipment,"all">[];gear:string;
};
export const arenaRoutines: ArenaRoutine[];
export const routinePlaces: Record<RoutinePlace,string>;
export const routineGoals: Record<RoutineGoal,string>;
export const routineEquipment: Record<RoutineEquipment,string>;
export const routineTimes: Record<RoutineTime,string>;
export function filterArenaRoutines(filters?:{place?:RoutinePlace;goal?:RoutineGoal;equipment?:RoutineEquipment;maxMinutes?:RoutineTime}):ArenaRoutine[];
export function routineExercises<T extends {slug:string}>(routine:ArenaRoutine,catalog:T[]):T[];
export function mergeArenaExercises<T extends {slug:string}>(selected:T[],additions:T[]):T[];
