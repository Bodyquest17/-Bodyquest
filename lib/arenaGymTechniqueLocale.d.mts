import type { ArenaGymTechnique } from "./arenaGymTechnique.mjs";
export const localizedGymTechniqueIds: readonly string[];
export function getArenaGymTechniqueLocale(slug:unknown,language:unknown): ArenaGymTechnique|null;
export const arenaGymTechniqueNoteLocale:Readonly<Record<"en"|"ru",Readonly<Record<string,string>>>>;
