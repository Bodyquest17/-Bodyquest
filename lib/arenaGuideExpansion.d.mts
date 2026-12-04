import type { ArenaGuideEntry } from "./arenaGuide.mjs";
import type { ArenaMuscles } from "./arenaMuscles.mjs";
import type { TechniqueClipData } from "./arenaTechniqueClips.mjs";
export const arenaGuideExpansion: ArenaGuideEntry[];
export const arenaGuideExpansionAnatomy: Readonly<Record<string,ArenaMuscles>>;
export const arenaGuideExpansionClips: Readonly<Record<string,TechniqueClipData>>;
