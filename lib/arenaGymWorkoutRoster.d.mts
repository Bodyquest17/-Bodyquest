import type { ArenaGuideEntry } from "./arenaGuide.mjs";
import type { ArenaMuscles } from "./arenaMuscles.mjs";
export const gymWorkoutRoster: ReadonlyArray<readonly [slug:string,difficulty:string,sets:number,reps:string]>;
export const arenaNewGymGuides: ArenaGuideEntry[];
export const arenaNewGymAnatomy: Readonly<Record<string,ArenaMuscles>>;
