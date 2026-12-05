export type MuscleZone = "serratus"|"rotators"|"chest"|"delts"|"biceps"|"triceps"|"forearms"|"hands"|"feet"|"core"|"sides"|"upperback"|"lats"|"lowback"|"glutes"|"abductors"|"quads"|"adductors"|"hamstrings"|"calves"|"shins"|"hipflexors"|"neck";
export type MuscleFilter = "all"|"chest"|"back"|"shoulders"|"arms"|"torso"|"legs"|"hips"|"neck";
export type ArenaMuscles = {primary:MuscleZone[];secondary:MuscleZone[];kind:"training"|"movement"|"mobility"};
export const muscleLabels: Readonly<Record<MuscleZone,string>>;
export const muscleFilters: Readonly<Record<MuscleFilter,string>>;
export function getArenaMuscles(slug:string): ArenaMuscles | undefined;
export function matchesArenaMuscle(slug:string, filter:MuscleFilter): boolean;
