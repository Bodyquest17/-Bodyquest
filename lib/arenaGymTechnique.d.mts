export type ArenaGymTechnique = Readonly<{ steps: readonly [string, string, string]; cue: string }>;
export const arenaGymTechnique: Readonly<Record<string, ArenaGymTechnique>>;
export function getArenaGymTechnique(slug: unknown): ArenaGymTechnique | null;
export const arenaGymAnatomyNotes: Readonly<Record<string, {note:string; source:string}>>;
