import type { ArenaGuideEntry } from "./arenaGuide.mjs";
export function readGuideFavorites(raw: string|null): string[];
export function toggleGuideFavorite(values: string[], slug: string): string[];
export function selectGuideFavorites(entries: ArenaGuideEntry[], selected: string[]): ArenaGuideEntry[];
