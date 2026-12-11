export type ArenaGuideEntry = { slug:string; name:string; category:string; muscle:string; equipment:string; instructions:string; cue:string; source?:string };
export const arenaGuide: ArenaGuideEntry[];
export function findArenaGuide(category:string, query:string, language?:string): ArenaGuideEntry[];
